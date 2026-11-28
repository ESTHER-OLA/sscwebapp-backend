
import "./config/env.js";

import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import { connectRedis } from "./config/redis.js";

import { moveExpiredEvents } from "./utils/migrateEvents.js";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./swagger.js";

const app = express();

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}

app.use(cors());
app.use(express.json());

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec)
);

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

const startServer = async () => {
  try {
    // 1. Connect MongoDB
    if (!MONGODB_URI) {
      throw new Error("MONGODB_URI is not configured");
    }

    await mongoose.connect(MONGODB_URI);
    console.log("MongoDB connected successfully");

    // 2. Connect Redis BEFORE importing routes
    await connectRedis();
    console.log("Redis is ready");

    // 3. Import routes only after Redis is connected
    const [
      { default: authRoutes },
      { default: officerRoutes },
      { default: eventRoutes },
      { default: registrationRoutes },
      { default: quoteRoutes },
      { default: pastEventRoutes },
      { default: communityRoutes },
      { default: dashboardRoutes },
      { default: contactRoutes },
    ] = await Promise.all([
      import("./routes/authRoutes.js"),
      import("./routes/officerRoutes.js"),
      import("./routes/eventRoutes.js"),
      import("./routes/registrationRoutes.js"),
      import("./routes/quotesRoutes.js"),
      import("./routes/pastEventRoutes.js"),
      import("./routes/communityRoutes.js"),
      import("./routes/dashboardRoutes.js"),
      import("./routes/contactRoutes.js"),
    ]);

    // 4. Register routes
    app.use("/api/auth", authRoutes);
    app.use("/api/officers", officerRoutes);
    app.use("/api/events", eventRoutes);
    app.use("/api/registrations", registrationRoutes);
    app.use("/api/quotes", quoteRoutes);
    app.use("/api/past-events", pastEventRoutes);
    app.use("/api/community", communityRoutes);
    app.use("/api/dashboard-stats", dashboardRoutes);
    app.use("/api/contact", contactRoutes);

    // 5. Run existing event migration
    await moveExpiredEvents();

    // 6. Start server
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    process.exit(1);
  }
};

startServer();
