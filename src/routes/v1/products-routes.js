import express from "express";
import accessTokenAutoRefresh from "../../middlewares/accessTokenAutoRefresh.js";
import { Admin, FileUpload, Authenticate } from "../../middlewares/index.js";
import {
  createProduct,
  getProducts,
  getProduct,
  updateProduct,
  deleteProduct,
} from "../../controllers/products-controller.js";

const router = express.Router();

// Public: list & get
router.get("/", getProducts);
router.get("/:id", getProduct);

// Protected: create, update, delete (requires authentication + admin)
router.post(
  "/",
  accessTokenAutoRefresh,
  Authenticate.authenticate,
  Admin.requireAdmin,
  FileUpload.multiFieldUploader,
  createProduct
);
router.patch(
  "/:id",
  accessTokenAutoRefresh,
  Authenticate.authenticate,
  Admin.requireAdmin,
  FileUpload.multiFieldUploader,
  updateProduct
);
router.delete(
  "/:id",
  accessTokenAutoRefresh,
  Authenticate.authenticate,
  Admin.requireAdmin,
  deleteProduct
);

export default router;
