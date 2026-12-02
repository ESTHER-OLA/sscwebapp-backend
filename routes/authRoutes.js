import express from "express";
import {
  registerAdmin,
  loginAdmin,
  updateAdmin,
  deleteAdmin,
  verifyAdminOTP,
  resendAdminOTP,
  forgotAdminPassword,
  resetAdminPassword,
} from "../controllers/authController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import {
  registerLimiter,
  loginLimiter,
  verifyOTPLimiter,
  resendOTPLimiter,
} from "../middleware/authRateLimit.js";

const router = express.Router();

router.post("/register", registerLimiter, registerAdmin);
router.post("/login", loginLimiter, loginAdmin);
router.post("/verify-otp", verifyOTPLimiter, verifyAdminOTP);
router.post("/resend-otp", resendOTPLimiter, resendAdminOTP);
router.put("/me", authenticateToken, updateAdmin);
router.delete("/me", authenticateToken, deleteAdmin);
// Password recovery
router.post("/forgot-password", forgotAdminPassword);
router.post("/reset-password", resetAdminPassword);

export default router;
