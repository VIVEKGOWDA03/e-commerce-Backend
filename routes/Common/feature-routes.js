const express = require("express");

const {
  addFeatureImage,
  getFeatureImages,
  deleteFeatureImage,
} = require("../../controllers/Common/feature-controller");

const { authMiddleware, authorize } = require("../../middleware/auth");

const routes = express.Router();

// Mixed file: the banner images are shown to everyone (GET stays public),
// but only an admin may add or delete them. So we guard per route here,
// instead of routes.use(...) which would also lock the public GET.
routes.post("/add", authMiddleware, authorize("admin"), addFeatureImage);
routes.get("/get", getFeatureImages);
routes.delete("/delete/:id", authMiddleware, authorize("admin"), deleteFeatureImage);

module.exports = routes;
