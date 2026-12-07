const express = require("express");

const {
  createOrder,
  capturePayment,
  getOrderDetails,
  getAllOrdersByUser,
} = require("../../controllers/Shop/order-controller");
const { authMiddleware } = require("../../middleware/auth");
// const {
//   createOrder,
//   capturePayment,
// } = require("../../controllers/Shop/code-controller");

const routes = express.Router();

// Orders belong to a logged-in user. Ownership of an individual order is
// checked inside the controllers (it needs the order from the database).
routes.use(authMiddleware);

routes.post("/create", createOrder);
routes.post("/capture", capturePayment);
routes.get("/mine", getAllOrdersByUser); // was GET /list/:userId
routes.get("/details/:id", getOrderDetails);

module.exports = routes;
