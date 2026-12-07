const paypal = require("../../helpers/paypal");
const Order = require("../../models/Order");
const Cart = require("../../models/Cart");
const Product = require("../../models/Product");

const mongoose = require("mongoose");

const createOrder = async (req, res) => {
  try {
    // The buyer is the logged-in user (from the verified token). The old code
    // trusted a userId sent in the body, so anyone could place an order
    // that appears in someone else's account.
    const userId = req.user.id;
    const {
      cartItems,
      addressInfo,
      orderStatus,
      productId,
      paymentMethod,
      paymentStatus,
      totalAmount,
      orderDate,
      orderUpdateDate,
      paymentId,
      payerId,
      cartId,
    } = req.body;

    if (!cartItems || !totalAmount || !addressInfo) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    const create_payment_json = {
      intent: "sale",
      payer: {
        payment_method: "paypal",
      },
      redirect_urls: {
        return_url: `${process.env.CLIENT_BASE_URL}/shop/paypal-return`,
        cancel_url: `${process.env.CLIENT_BASE_URL}/shop/paypal-cancel`,
      },
      transactions: [
        {
          item_list: {
            items: cartItems.map((item) => ({
              name: item.title,
              sku: item.productId,
              price: item.price.toFixed(2),
              currency: "USD",
              quantity: item.quantity,
            })),
          },
          amount: {
            currency: "USD",
            total: totalAmount.toFixed(2),
          },
          description: "description",
        },
      ],
    };

    paypal.payment.create(create_payment_json, async (error, paymentInfo) => {
      if (error) {
        console.log(error);
        return res.status(500).json({
          success: false,
          message: "Error while Creating paypal payment",
        });
      }

      // `const` matters: this used to be an implicit GLOBAL shared by every
      // request, so two buyers checking out at the same moment could be
      // handed each other's orderId. (The `else` is gone because the error
      // branch above already returns, and this must be visible below.)
      const newlyCreatedOrder = new Order({
        userId,
        cartItems,
        addressInfo,
        orderStatus,
        productId,
        paymentMethod,
        paymentStatus,
        totalAmount,
        orderDate,
        orderUpdateDate,
        paymentId,
        payerId,
        cartId,
      });
      await newlyCreatedOrder.save();

      const approvalUrl = paymentInfo.links.find(
        (link) => link.rel === "approval_url"
      ).href;

      res.status(201).json({
        success: true,
        approvalUrl,
        orderId: newlyCreatedOrder._id,
      });
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "some error occured",
    });
  }
};

const capturePayment = async (req, res) => {
  try {
    const { payerId, paymentId, orderId } = req.body;
    let order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({
        // was `req.status` (a typo that crashed instead of replying 404)
        success: false,
        message: "Order Not Found",
      });
    }

    // Only the buyer may confirm their own order. Without this check any
    // logged-in user could mark someone else's order as paid by sending its id.
    if (order.userId !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: "You can't confirm someone else's order",
      });
    }
    order.paymentStatus = "paid";
    order.orderStatus = "confirmed";
    order.paymentId = paymentId;
    order.payerId = payerId;

    for (let item of order.cartItems) {
      let product = await Product.findById(item.productId);

      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Not enough stock for this product ${product.title} `,
        });
      }
      product.totalStock -= item.quantity;
      await product.save();
    }

    // cartId was supplied by the client when the order was created, so don't
    // trust it blindly: only delete it if that cart really belongs to this
    // user. (Cart.userId is an ObjectId; Mongoose casts the string for us.)
    await Cart.findOneAndDelete({ _id: order.cartId, userId: req.user.id });
    await order.save();
    res.status(200).json({
      success: true,
      message: "order confirmed",
      data: order,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "some error occured",
    });
  }
};

const getAllOrdersByUser = async (req, res) => {
  try {
    // "My orders": no :userId in the URL any more (GET /order/mine).
    const userId = req.user.id;
    const orders = await Order.find({ userId });
    if (!orders.length) {
      return res.status(404).json({
        success: false,
        message: "not orders found",
      });
    }
    res.status(200).json({
      success: true,
      data: orders,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "some error occured",
    });
  }
};

const getOrderDetails = async (req, res) => {
  try {
    const { id } = req.params;

    // Validate the ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Order ID",
      });
    }

    // Fetch the order
    const order = await Order.findById(id);
    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // Ownership check (IDOR protection): you may view an order only if it is
    // yours, or you are an admin. Knowing an order id must not be enough.
    // 403 = "I know who you are, but this isn't yours".
    if (order.userId !== req.user.id && req.user.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "You don't have access to this order",
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("Error fetching order:", error); // Log detailed error
    res.status(500).json({
      success: false,
      message: "An error occurred while fetching the order",
    });
  }
};

module.exports = {
  createOrder,
  capturePayment,
  getOrderDetails,
  getAllOrdersByUser,
};
