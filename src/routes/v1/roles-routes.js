import express from "express";
import accessTokenAutoRefresh from "../../middlewares/accessTokenAutoRefresh.js";
import { Admin, Authenticate } from "../../middlewares/index.js";
import {
  createRole,
  getRoles,
  getRole,
  updateRole,
  deleteRole,
} from "../../controllers/roles-controller.js";

const router = express.Router();

// Public: list & get
router.get("/", getRoles);
router.get("/:id", getRole);

// Protected: create, update, delete (requires authentication + admin)
router.post(
  "/",
  accessTokenAutoRefresh,
  Authenticate.authenticate,
  Admin.requireAdmin,
  createRole
);

router.patch(
  "/:id",
  accessTokenAutoRefresh,
  Authenticate.authenticate,
  Admin.requireAdmin,
  updateRole
);

router.delete(
  "/:id",
  accessTokenAutoRefresh,
  Authenticate.authenticate,
  Admin.requireAdmin,
  deleteRole
);

export default router;
