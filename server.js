import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";

import authRoutes from "./routes/authRoutes.js";
import officerRoutes from "./routes/officerRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import registrationRoutes from "./routes/registrationRoutes.js";
import quoteRoutes from "./routes/quotesRoutes.js";
import pastEventRoutes from "./routes/pastEventRoutes.js";
import communityRoutes from "./routes/communityRoutes.js";

import { moveExpiredEvents } from "./utils/migrateEvents.js";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

// use Render port or fallback for localhost
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log("✅ MongoDB connected");

    await moveExpiredEvents();

    app.listen(process.env.PORT, () =>
      console.log(`🚀 Server running on port ${process.env.PORT}`)
    );
  })
  .catch((err) => console.error("❌ DB error:", err));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/officers", officerRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/quotes", quoteRoutes);
app.use("/api/past-events", pastEventRoutes);
app.use("/api/community", communityRoutes);
