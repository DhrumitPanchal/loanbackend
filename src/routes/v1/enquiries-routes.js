import express from "express";
import accessTokenAutoRefresh from "../../middlewares/accessTokenAutoRefresh.js";
import { Admin, FileUpload, Authenticate } from "../../middlewares/index.js";
import {
  createEnquiry,
  getEnquiries,
  getEnquiry,
  updateEnquiry,
  deleteEnquiry,
} from "../../controllers/enquiries-controller.js";

const router = express.Router();

// Public: list & get
router.get("/", getEnquiries);
router.get("/:id", getEnquiry);

// Protected: create, update, delete (requires authentication + admin)
router.post(
  "/",
  accessTokenAutoRefresh,
  Authenticate.authenticate,
  Admin.requireAdmin,
  createEnquiry
);
router.patch(
  "/:id",
  accessTokenAutoRefresh,
  Authenticate.authenticate,
  Admin.requireAdmin,
  updateEnquiry
);
router.delete(
  "/:id",
  accessTokenAutoRefresh,
  Authenticate.authenticate,
  Admin.requireAdmin,
  deleteEnquiry
);

export default router;
