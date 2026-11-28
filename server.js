
import "./config/env.js";

import express from "express";
import mongoose from "mongoose";
import cors from "cors";

import { connectRedis } from "./config/redis.js";

// Routes
import authRoutes from "./routes/authRoutes.js";
import officerRoutes from "./routes/officerRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import registrationRoutes from "./routes/registrationRoutes.js";
import quoteRoutes from "./routes/quotesRoutes.js";
import pastEventRoutes from "./routes/pastEventRoutes.js";
import communityRoutes from "./routes/communityRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

import { moveExpiredEvents } from "./utils/migrateEvents.js";

import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./swagger.js";

const app = express();

// Trust Render's proxy in production.
// This allows Express to resolve the original client IP.
if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(cors());
app.use(express.json());

// Swagger documentation
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/officers", officerRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/quotes", quoteRoutes);
app.use("/api/past-events", pastEventRoutes);
app.use("/api/community", communityRoutes);
app.use("/api/dashboard-stats", dashboardRoutes);

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

const startServer = async () => {
  try {
    // 1. Connect to MongoDB
    if (!MONGODB_URI) {
      throw new Error("MONGODB_URI is not configured");
    }

    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB connected successfully");

    // 2. Run your existing event migration
    await moveExpiredEvents();
    console.log("Expired events migration completed");

    // 3. Connect to Redis before accepting requests
    await connectRedis();

    // 4. Start Express
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
