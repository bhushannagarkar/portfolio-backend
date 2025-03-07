import express from "express";
import {
  getUser,
  login,
  logout,
  register,
  updatePassword,
  updateProfile,
  forgotPassword,

  getUserForPortfolio,
  verifyOTPAndResetPassword,
  resendOTP,
} from "../controller/userController.js";
import { isAuthenticated } from "../middlewares/auth.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/me", isAuthenticated, getUser);
router.get("/logout", isAuthenticated, logout);
router.get("/portfolio/me", getUserForPortfolio);
router.put("/password/update", isAuthenticated, updatePassword);
router.put("/me/profile/update", isAuthenticated, updateProfile);


// Replace your existing password reset routes with these
router.post("/password/forgot", forgotPassword);
router.post("/password/verify-otp-reset", verifyOTPAndResetPassword);
router.post("/password/resend-otp", resendOTP);

export default router;
