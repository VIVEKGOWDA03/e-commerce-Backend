const express = require("express");

const {
  addProductReview,
  getProductReview,
} = require("../../controllers/Shop/product-review-controller");

const { authMiddleware } = require("../../middleware/auth");

const routes = express.Router();

// Mixed file again: anyone may READ reviews (public GET), but you must be
// logged in to WRITE one, so authMiddleware is on this route only.
routes.post("/add", authMiddleware, addProductReview);
routes.get("/:productId", getProductReview);
module.exports = routes;
