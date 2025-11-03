import express from "express";
import accessTokenAutoRefresh from "../../middlewares/accessTokenAutoRefresh.js";
import { Admin, Authenticate } from "../../middlewares/index.js";
import {
  createModulePermission,
  getModulePermissions,
  getModulePermission,
  updateModulePermission,
  deleteModulePermission,
} from "../../controllers/module-permissions-controller.js";

const router = express.Router();

// Public: list & get 
router.get("/", getModulePermissions);
router.get("/:id", getModulePermission);

// Protected: create, update, delete
router.post(
  "/",
  accessTokenAutoRefresh,
  Authenticate.authenticate,
  Admin.requireAdmin,
  createModulePermission
);

router.patch(
  "/:id",
  accessTokenAutoRefresh,
  Authenticate.authenticate,
  Admin.requireAdmin,
  updateModulePermission
);

router.delete(
  "/:id",
  accessTokenAutoRefresh,
  Authenticate.authenticate,
  Admin.requireAdmin,
  deleteModulePermission
);

export default router;
