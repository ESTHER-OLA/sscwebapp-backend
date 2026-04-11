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
router.post("/:id/register", createRegistration);

// Get all registrations (admin only)
router.get("/", authenticateToken, getRegistrations);

// Get registrations for a single event (admin only)
router.get("/:id/registrations", authenticateToken, getEventRegistrations);

// Export registrations for one event as CSV (admin only)
router.get("/:id/registrations/export", authenticateToken, exportRegistrations);

// Send bulk email to event attendees (admin only)
router.post("/:id/send-bulk-email", authenticateToken, sendBulkEmail);

// Delete registration (admin only)
router.delete("/:id", authenticateToken, deleteRegistration);

export default router;
