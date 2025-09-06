import express from "express";
import {
  createOfficer,
  getOfficers,
  updateOfficer,
  deleteOfficer,
} from "../controllers/officerController.js";

import { authenticateToken } from "../middleware/authMiddleware.js";
import {
  uploadOfficerBot,
  uploadOfficerPrincipal,
} from "../utils/cloudinary.js";

const router = express.Router();

// GET officers
router.get("/", getOfficers);

// POST officer with upload + auth
router.post(
  "/",
  authenticateToken,
  (req, res, next) => {
    const { type } = req.body;
    if (type === "bot") return uploadOfficerBot.single("image")(req, res, next);
    else return uploadOfficerPrincipal.single("image")(req, res, next);
  },
  createOfficer
);

// PUT officer
router.put("/:id", authenticateToken, updateOfficer);

// DELETE officer
router.delete("/:id", authenticateToken, deleteOfficer);

export default router;
