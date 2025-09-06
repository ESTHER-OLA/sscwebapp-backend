import express from "express";
import {
  getPastEvents,
  createPastEvent,
  updatePastEvent,
  deletePastEvent,
} from "../controllers/pastEventController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import { uploadPastEvent } from "../utils/cloudinary.js";

const router = express.Router();

// GET all past events
router.get("/", getPastEvents);

// CREATE past event (with images & videos upload)
router.post(
  "/",
  authenticateToken,
  uploadPastEvent.fields([
    { name: "coverImage", maxCount: 1 },
    { name: "images", maxCount: 20 },
  ]),
  createPastEvent
);

// UPDATE past event
router.put(
  "/:id",
  authenticateToken,
  uploadPastEvent.fields([
    { name: "coverImage", maxCount: 1 },
    { name: "images", maxCount: 20 },
  ]),
  updatePastEvent
);

// DELETE past event
router.delete("/:id", authenticateToken, deletePastEvent);

export default router;
