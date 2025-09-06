import express from "express";
import {
  createQuote,
  getQuotes,
  getTodayQuote,
  updateQuote,
  deleteQuote,
} from "../controllers/quoteController.js";

import { authenticateToken } from "../middleware/authMiddleware.js";
import { uploadNewQuote, uploadPastQuote } from "../utils/cloudinary.js";

const router = express.Router();

// Get all quotes
router.get("/quotes", getQuotes);

// Get today's quote
router.get("/quotes/today", getTodayQuote);

// Create quote (with dynamic image upload based on date)
router.post(
  "/quotes",
  authenticateToken,
  (req, res, next) => {
    const quoteDate = new Date(req.body.date);
    if (quoteDate < new Date()) {
      return uploadPastQuote.single("image")(req, res, next);
    }
    return uploadNewQuote.single("image")(req, res, next);
  },
  createQuote
);

// Update quote
router.put("/quotes/:id", authenticateToken, updateQuote);

// Delete quote
router.delete("/quotes/:id", authenticateToken, deleteQuote);

export default router;
