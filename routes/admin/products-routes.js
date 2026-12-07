const express = require("express");

const {
  handleImageUpload,
  addProduct,
  deleteProduct,
  editProduct,
  fetchAllProduct,
} = require("../../controllers/admin/products-controller");

const { upload } = require("../../helpers/cloudinary");
const { authMiddleware, authorize } = require("../../middleware/auth");

const routes = express.Router();

// Every route in this file is admin-only. `routes.use(...)` runs these two
// middlewares before ANY route below, so a new route added later is protected
// by default (you can't forget it).
routes.use(authMiddleware, authorize("admin"));

routes.post("/upload-image", upload.single("my_file"), handleImageUpload);
routes.post("/add", addProduct);
routes.put("/edit/:id", editProduct);
routes.delete("/delete/:id", deleteProduct);
routes.get("/get", fetchAllProduct);

module.exports = routes;
