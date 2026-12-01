
import express from "express";
import {
  submitContactMessage,
  getContactMessages,
  getContactMessageById,
  updateContactMessageStatus,
  deleteContactMessage,
} from "../controllers/contactController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public website: submit a message endpoint
router.post("/", submitContactMessage);

// Admin dashboard: all routes below require authentication endpoint
router.get("/", authenticateToken, getContactMessages);
router.get("/:id", authenticateToken, getContactMessageById);
router.patch("/:id/status", authenticateToken, updateContactMessageStatus);
router.delete("/:id", authenticateToken, deleteContactMessage);

export default router;
