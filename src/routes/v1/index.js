import express from "express";

import {
  signup,
  verifyEmail,
  login,
  userProfile,
  logout,
  changeUserPassword,
  sendUserPasswordResetEmail,
  userPasswordReset,
  searchByName,
  googleLogin,
  checkEmailExists,
  verifySignupOtps,
  resendOtp,
} from "../../controllers/auth-controller.js";
import accessTokenAutoRefresh from "../../middlewares/accessTokenAutoRefresh.js";
import passport from "passport";

import { UserMiddleware } from "../../middlewares/index.js";
import {
  getUser,
  getUsers,
  deleteUser,
  updateUser,
} from "../../controllers/users-controller.js";
import productsRoutes from "./products-routes.js";
import enquiriesRoutes from "./enquiries-routes.js";
import rolesRoutes from "./roles-routes.js";
import modulesRoutes from "./modules-routes.js";
import modulePermissionsRoutes from "./module-permissions-routes.js";

const router = express.Router();

/**
 * auth routes
 */
router.post("/signup", signup);
router.post("/google-login", googleLogin);
router.get("/search-by-name", searchByName);
router.post("/search-by-email", checkEmailExists);
//kyc upload

router.post("/verify-email", verifyEmail);
router.post("/login", login);
router.post("/request-otp", resendOtp);

router.post("/verify-otp", verifySignupOtps);

router.post(
  "/logout",
  accessTokenAutoRefresh,
  passport.authenticate("jwt", { session: false }),
  logout
);
router.post(
  "/change-password",
  accessTokenAutoRefresh,
  passport.authenticate("jwt", { session: false }),
  changeUserPassword
);
router.post("/reset-password-link", sendUserPasswordResetEmail);
router.post("/reset-password/:id/:token", userPasswordReset);
/**
 * user routes
 */
router.get(
  "/me",
  accessTokenAutoRefresh,
  passport.authenticate("jwt", { session: false }),
  userProfile
);
router.get(
  "/user/:id",
  accessTokenAutoRefresh,
  passport.authenticate("jwt", { session: false }),
  getUser
);
router.delete(
  "/user/:id",
  accessTokenAutoRefresh,
  passport.authenticate("jwt", { session: false }),
  deleteUser
);
router.patch("/user/:id", updateUser);
router.get(
  "/users",
  UserMiddleware.validateGetAllRequest,
  accessTokenAutoRefresh,
  passport.authenticate("jwt", { session: false }),
  getUsers
);

// products
router.use("/products", productsRoutes);
// enquiries
router.use("/enquiries", enquiriesRoutes);
// roles
router.use("/roles", rolesRoutes);
// modules
router.use("/modules", modulesRoutes);
// module permissions
router.use("/module-permissions", modulePermissionsRoutes);

export default router;
