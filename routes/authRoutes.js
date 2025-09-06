import express from "express";
import {
  registerAdmin,
  loginAdmin,
  updateAdmin,
  deleteAdmin,
} from "../controllers/authController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerAdmin);
router.post("/login", loginAdmin);
router.put("/me", authenticateToken, updateAdmin);
router.delete("/me", authenticateToken, deleteAdmin);

export default router;
