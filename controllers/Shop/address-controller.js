const { express } = require("express");
const Address = require("../../models/Address");

const addAddress = async (req, res) => {
  try {
    // The owner is the logged-in user (from the verified token), never a
    // value the client sends. Otherwise anyone could create addresses
    // under another user's id.
    const userId = req.user.id;
    const { city, pincode, phone, address, notes } = req.body;
    if (!city || !pincode || !phone || !address || !notes) {
      return res.status(400).json({
        success: false,
        message: "Invalid data provided",
      });
    }

    const newlyCreatedAddress = new Address({
      userId,
      city,
      pincode,
      phone,
      address,
      notes,
    });

    await newlyCreatedAddress.save();
    res.status(201).json({
      success: true,
      data: newlyCreatedAddress,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "error",
    });
  }
};

const fetchAllAddress = async (req, res) => {
  try {
    // Only the logged-in user's own addresses.
    const userId = req.user.id;

    const addressList = await Address.find({ userId });
    res.status(200).json({
      success: true, // was `false` on a successful response (a copy-paste bug)
      data: addressList,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "error",
    });
  }
};

const editAllAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { addressId } = req.params;
    if (!addressId) {
      return res.status(400).json({
        success: false,
        message: "addressId required",
      });
    }

    // Whitelist the editable fields. Passing req.body straight into the
    // update ("mass assignment") would let a client send { userId: "<victim>" }
    // and hand their address over to another account, or overwrite _id.
    const { city, pincode, phone, address: street, notes } = req.body;
    const updates = { city, pincode, phone, address: street, notes };
    Object.keys(updates).forEach(
      (key) => updates[key] === undefined && delete updates[key]
    );

    // The filter has TWO conditions: the address id AND "owned by me".
    // Someone else's address simply isn't found (404), so we don't even
    // reveal that it exists.
    const address = await Address.findOneAndUpdate(
      {
        _id: addressId,
        userId,
      },
      updates,
      { new: true }
    );

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    res.status(200).json({
      success: true,
      data: address,
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "error",
    });
  }
};

const deleteAllAddress = async (req, res) => {
  try {
    const userId = req.user.id;
    const { addressId } = req.params;

    if (!addressId) {
      return res.status(400).json({
        success: false,
        message: "addressId required",
      });
    }

    // Same two-condition filter: you can only delete your own address.
    const address = await Address.findOneAndDelete({ _id: addressId, userId });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Address not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Address deleted",
    });
  } catch (e) {
    console.log(e);
    res.status(500).json({
      success: false,
      message: "error",
    });
  }
};

module.exports = {
  addAddress,
  editAllAddress,
  fetchAllAddress,
  deleteAllAddress,
};
