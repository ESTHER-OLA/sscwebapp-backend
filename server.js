import "./config/env.js";

import express from "express";
import mongoose from "mongoose";
import cors from "cors";

//route and controller imports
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
app.use(cors());
app.use(express.json());

// use Render port or fallback for localhost
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log("MongoDB connected: ACTIVE");

    await moveExpiredEvents();

    app.listen(PORT, () =>
      console.log(`Server running on port ${process.env.PORT}`),
    );
  })
  .catch((err) => console.error("DB error:", err));

// Add this before your routes here
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
// Routes
app.use("/api/auth", authRoutes);
app.use("/api/officers", officerRoutes);
app.use("/api/events", eventRoutes);
app.use("/api/registrations", registrationRoutes);
app.use("/api/quotes", quoteRoutes);
app.use("/api/past-events", pastEventRoutes);
app.use("/api/community", communityRoutes);
app.use("/api/dashboard-stats", dashboardRoutes);
