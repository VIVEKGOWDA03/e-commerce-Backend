const express = require("express");

const {
  addAddress,
  editAllAddress,
  fetchAllAddress,
  deleteAllAddress,
} = require("../../controllers/Shop/address-controller");
const { authMiddleware } = require("../../middleware/auth");

const routes = express.Router();

// Addresses are private to each logged-in user.
routes.use(authMiddleware);

routes.post("/add", addAddress);
routes.get("/get", fetchAllAddress); // was GET /get/:userId
routes.delete("/delete/:addressId", deleteAllAddress); // was /delete/:userId/:addressId
routes.put("/edit/:addressId", editAllAddress); // was /edit/:userId/:addressId

module.exports = routes;
