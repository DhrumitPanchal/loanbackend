import express from "express";
import accessTokenAutoRefresh from "../../middlewares/accessTokenAutoRefresh.js";
import { Admin, Authenticate } from "../../middlewares/index.js";
import {
  createModule,
  getModules,
  getModule,
  updateModule,
  deleteModule,
} from "../../controllers/modules-controller.js";

const router = express.Router();

// Public: list & get
router.get("/", getModules);
router.get("/:id", getModule);

// Protected: create, update, delete (requires authentication + admin)
router.post(
  "/",
  accessTokenAutoRefresh,
  Authenticate.authenticate,
  Admin.requireAdmin,
  createModule
);

router.patch(
  "/:id",
  accessTokenAutoRefresh,
  Authenticate.authenticate,
  Admin.requireAdmin,
  updateModule
);

router.delete(
  "/:id",
  accessTokenAutoRefresh,
  Authenticate.authenticate,
  Admin.requireAdmin,
  deleteModule
);

export default router;
