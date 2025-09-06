import express from "express";
import {
  createMember,
  getMembers,
  updateMemberStatus,
  deleteMember,
} from "../controllers/communityController.js";
import { authenticateToken } from "../middleware/authMiddleware.js";

const router = express.Router();

// @route   POST /api/community/join
// @desc    Join community
// @access  Public
router.post("/join", createMember);

// @route   GET /api/community/members
// @desc    Get community members with pagination & filter
// @access  Private (admin only)
router.get("/members", authenticateToken, getMembers);

// @route   PUT /api/community/members/:id/status
// @desc    Update member status
// @access  Private (admin only)
router.put("/members/:id/status", authenticateToken, updateMemberStatus);

// @route   DELETE /api/community/members/:id
// @desc    Delete member
// @access  Private (admin only)
router.delete("/members/:id", authenticateToken, deleteMember);

export default router;
