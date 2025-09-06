import express from "express";
import {
  createRegistration,
  getRegistrations,
  getEventRegistrations,
  exportRegistrations,
  sendBulkEmail,
  deleteRegistration,
} from "../controllers/registrationController.js";

import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// Register attendee for an event
router.post("/events/:id/register", createRegistration);

// Get all registrations (admin only)
router.get("/registrations", authenticateToken, getRegistrations);

// Get registrations for a single event (admin only)
router.get(
  "/events/:id/registrations",
  authenticateToken,
  getEventRegistrations
);

// Export registrations for one event as CSV (admin only)
router.get(
  "/events/:id/registrations/export",
  authenticateToken,
  exportRegistrations
);

// Send bulk email to event attendees (admin only)
router.post("/events/:id/send-bulk-email", authenticateToken, sendBulkEmail);

// Delete registration (admin only)
router.delete("/registrations/:id", authenticateToken, deleteRegistration);

export default router;
