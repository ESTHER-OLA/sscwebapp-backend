import express from "express";
import {
  getEvents,
  getUpcomingEvents,
  createEvent,
  updateEvent,
  deleteEvent,
} from "../controllers/eventController.js";

import { authenticateToken } from "../middleware/authMiddleware.js";
import { uploadUpcomingEvent } from "../utils/cloudinary.js";

const router = express.Router();

router.get("/", getEvents);
router.get("/upcoming", getUpcomingEvents);

router.post(
  "/",
  authenticateToken,
  uploadUpcomingEvent.single("image"),
  createEvent
);
router.put(
  "/:id",
  authenticateToken,
  uploadUpcomingEvent.single("image"),
  updateEvent
);
router.delete("/:id", authenticateToken, deleteEvent);

export default router;
