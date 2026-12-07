const express = require("express");

const {
  addToCart,
  updateCartItemQty,
  deleteCartItem,
  fetchCartItem,
} = require("../../controllers/Shop/cart-controller");
const { authMiddleware } = require("../../middleware/auth");

const routes = express.Router();

// A cart belongs to a logged-in user. Any role may use it (no authorize()),
// but you must be authenticated, and the controller reads WHO you are from
// req.user.id, never from the URL or body.
routes.use(authMiddleware);

routes.post("/add", addToCart);
routes.get("/get", fetchCartItem); // was GET /get/:userId
routes.put("/update-cart", updateCartItemQty);
routes.delete("/:productId", deleteCartItem); // was DELETE /:userId/:productId

module.exports = routes;
