import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import multer from "multer";
import {
  uploadOfficerBot,
  uploadOfficerPrincipal,
  uploadUpcomingEvent,
  uploadPastEvent,
  uploadNewQuote,
  uploadPastQuote,
  uploadPastEventVideo,
} from "./utils/cloudinary.js";
import path from "path";
import dotenv from "dotenv";
import { fileURLToPath } from "url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET;
const MONGODB_URI = process.env.MONGODB_URI;

// Middleware
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// MongoDB connection
mongoose
  .connect(MONGODB_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Schemas
const adminSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    name: { type: String, required: true },
    role: { type: String, default: "admin" },

    lastLogin: { type: Date },
    loginHistory: [
      {
        timestamp: { type: Date },
        ip: { type: String },
        location: { type: String }, // Optional, to be fetched from IP
      },
    ],
  },
  { timestamps: true }
);

const officerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    position: { type: String, required: true },
    image: { type: String },
    bio: { type: String },
    type: { type: String, enum: ["bot", "principal"], required: true },
  },
  { timestamps: true }
);

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    location: { type: String, required: true },
    image: { type: String },
    category: { type: String, required: true },
    maxAttendees: { type: Number, default: 100 },
    currentAttendees: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["upcoming", "ongoing", "completed"],
      default: "upcoming",
    },
    registrationOpen: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const registrationSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    organization: { type: String },
    registrationDate: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const quoteSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    author: { type: String, default: "SSC Team" },
    date: { type: Date, default: Date.now },
    image: { type: String }, // Add image field for uploaded quote designs
  },
  { timestamps: true }
);

const pastEventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    location: { type: String, required: true },
    images: [{ type: String }],
    videos: [
      {
        title: { type: String },
        url: { type: String },
        description: { type: String },
      },
    ],
    activities: [{ type: String }],
    impact: { type: String },
    attendees: { type: Number, default: 0 },
    highlights: [{ type: String }],
    testimonials: [
      {
        name: { type: String },
        message: { type: String },
        image: { type: String },
      },
    ],
    category: { type: String, required: true },
  },
  { timestamps: true }
);

const communityMemberSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    role: { type: String, default: "admin" },
    phone: { type: String, required: true },
    age: { type: Number, required: true },
    occupation: { type: String, required: true },
    location: { type: String, required: true },
    interests: [{ type: String }],
    motivation: { type: String, required: true },
    howDidYouHear: { type: String, required: true },
    agreeToTerms: { type: Boolean, required: true },
    joinedAt: { type: Date, default: Date.now },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
  },
  { timestamps: true }
);

// Models
const Admin = mongoose.model("Admin", adminSchema);
const Officer = mongoose.model("Officer", officerSchema);
const Event = mongoose.model("Event", eventSchema);
const Registration = mongoose.model("Registration", registrationSchema);
const Quote = mongoose.model("Quote", quoteSchema);
const PastEvent = mongoose.model("PastEvent", pastEventSchema);
const CommunityMember = mongoose.model(
  "CommunityMember",
  communityMemberSchema
);

// Auth middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Access token required" });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: "Invalid or expired token" });
    }
    req.user = user;
    next();
  });
};

// Routes

// Auth routes
app.post("/api/auth/register", async (req, res) => {
  try {
    const { email, password, name } = req.body;

    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({ message: "Admin already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = new Admin({ email, password: hashedPassword, name });
    await admin.save();

    const token = jwt.sign({ id: admin._id, email: admin.email }, JWT_SECRET);
    res.status(201).json({
      token,
      admin: { id: admin._id, email: admin.email, name: admin.name },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

import fetch from "node-fetch"; // Add this at the top if not already

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });

    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const ip =
      req.headers["x-forwarded-for"]?.split(",")[0] || req.socket.remoteAddress;

    // Fetch location from ip-api
    let location = "Unknown";
    try {
      const geoRes = await fetch(`http://ip-api.com/json/${ip}`);
      const data = await geoRes.json();
      if (data.status === "success") {
        location = `${data.city || "Unknown City"}, ${
          data.country || "Unknown Country"
        }`;
      }
    } catch (err) {
      console.error("Geolocation fetch failed:", err.message);
    }

    // Update login history
    admin.lastLogin = new Date();
    admin.loginHistory = admin.loginHistory || [];
    admin.loginHistory.push({
      timestamp: new Date(),
      ip,
      location,
    });

    await admin.save();

    const token = jwt.sign({ id: admin._id, email: admin.email }, JWT_SECRET);
    res.json({
      token,
      admin: {
        id: admin._id,
        email: admin.email,
        name: admin.name,
        lastLogin: admin.lastLogin,
        location,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Officers routes
app.get("/api/officers", async (req, res) => {
  try {
    const { type } = req.query;
    const filter = type ? { type } : {};
    const officers = await Officer.find(filter);
    res.json(officers);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.post(
  "/api/officers",
  authenticateToken,
  (req, res, next) => {
    const { type } = req.body;
    if (type === "bot") return uploadOfficerBot.single("image")(req, res, next);
    else return uploadOfficerPrincipal.single("image")(req, res, next);
  },
  async (req, res) => {
    try {
      const { name, position, bio, type } = req.body;
      const image = req.file?.path || null;
      const officer = new Officer({ name, position, bio, type, image });
      await officer.save();
      res.status(201).json(officer);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
);

app.put("/api/officers/:id", authenticateToken, async (req, res) => {
  try {
    const { name, position, bio, type } = req.body;
    const updateData = { name, position, bio, type };

    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
    }

    const officer = await Officer.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });
    res.json(officer);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.delete("/api/officers/:id", authenticateToken, async (req, res) => {
  try {
    await Officer.findByIdAndDelete(req.params.id);
    res.json({ message: "Officer deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Events routes
app.get("/api/events", async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : {};
    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.get("/api/events/upcoming", async (req, res) => {
  try {
    const events = await Event.find({
      status: "upcoming",
      date: { $gte: new Date() },
    }).sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.post(
  "/api/events",
  authenticateToken,
  uploadUpcomingEvent.single("image"),
  async (req, res) => {
    try {
      const {
        title,
        description,
        date,
        location,
        category,
        maxAttendees,
        registrationOpen,
      } = req.body;
      const image = req.file?.path || null;

      const status = new Date(date) < new Date() ? "completed" : "upcoming";
      const event = new Event({
        title,
        description,
        date,
        location,
        category,
        maxAttendees,
        image,
        status,
        registrationOpen: registrationOpen !== "false",
      });
      await event.save();
      res.status(201).json(event);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
);

app.put("/api/events/:id", authenticateToken, async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      location,
      category,
      maxAttendees,
      status,
      registrationOpen,
    } = req.body;
    const updateData = {
      title,
      description,
      date,
      location,
      category,
      maxAttendees,
      status,
      registrationOpen,
    };

    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
    }

    const event = await Event.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.delete("/api/events/:id", authenticateToken, async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    await Registration.deleteMany({ eventId: req.params.id });
    res.json({ message: "Event deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Event registration routes
app.post("/api/events/:id/register", async (req, res) => {
  try {
    const { name, email, phone, organization } = req.body;
    const eventId = req.params.id;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    if (!event.registrationOpen) {
      return res
        .status(400)
        .json({ message: "Registration is closed for this event" });
    }

    if (event.currentAttendees >= event.maxAttendees) {
      return res.status(400).json({ message: "Event is full" });
    }

    // Check if user already registered
    const existingRegistration = await Registration.findOne({ eventId, email });
    if (existingRegistration) {
      return res
        .status(400)
        .json({ message: "You are already registered for this event" });
    }

    const registration = new Registration({
      eventId,
      name,
      email,
      phone,
      organization,
    });
    await registration.save();

    await Event.ate(eventId, { $inc: { currentAttendees: 1 } });

    res.status(201).json({ message: "Registration successful", registration });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.get(
  "/api/events/:id/registrations",
  authenticateToken,
  async (req, res) => {
    try {
      const registrations = await Registration.find({
        eventId: req.params.id,
      }).sort({ registrationDate: -1 });
      res.json(registrations);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
);

app.get("/api/registrations", authenticateToken, async (req, res) => {
  try {
    const registrations = await Registration.find()
      .populate("eventId", "title date location")
      .sort({ registrationDate: -1 });
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.get(
  "/api/events/:id/registrations/export",
  authenticateToken,
  async (req, res) => {
    try {
      const registrations = await Registration.find({ eventId: req.params.id })
        .populate("eventId", "title date location")
        .sort({ registrationDate: -1 });

      const event = await Event.findById(req.params.id);

      // Create CSV content
      const csvHeader = "Name,Email,Phone,Organization,Registration Date\n";
      const csvContent = registrations
        .map(
          (reg) =>
            `"${reg.name}","${reg.email}","${reg.phone}","${
              reg.organization || ""
            }","${new Date(reg.registrationDate).toLocaleDateString()}"`
        )
        .join("\n");

      const csv = csvHeader + csvContent;

      res.setHeader("Content-Type", "text/csv");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename="${event.title}-registrations.csv"`
      );
      res.send(csv);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
);

// Bulk email endpoint
app.post(
  "/api/events/:id/send-bulk-email",
  authenticateToken,
  async (req, res) => {
    try {
      const { subject, message } = req.body;
      const registrations = await Registration.find({ eventId: req.params.id });

      // In a real application, you would integrate with an email service like SendGrid, Mailgun, etc.
      // For now, we'll just return the email data that would be sent
      const emailData = {
        recipients: registrations.map((reg) => reg.email),
        subject,
        message,
        totalRecipients: registrations.length,
      };

      res.json({
        message: "Bulk email prepared successfully",
        emailData,
        note: "In production, this would send actual emails via email service provider",
      });
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
);

// Quotes routes
app.get("/api/quotes", async (req, res) => {
  try {
    const quotes = await Quote.find().sort({ date: -1 });
    res.json(quotes);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.get("/api/quotes/today", async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const quote = await Quote.findOne({
      date: { $gte: today, $lt: tomorrow },
    });

    if (!quote) {
      const latestQuote = await Quote.findOne().sort({ date: -1 });
      return res.json(latestQuote);
    }

    res.json(quote);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.post(
  "/api/quotes",
  authenticateToken,
  (req, res, next) => {
    const quoteDate = new Date(req.body.date);
    if (quoteDate < new Date())
      return uploadPastQuote.single("image")(req, res, next);
    return uploadNewQuote.single("image")(req, res, next);
  },
  async (req, res) => {
    try {
      const { text, author, date } = req.body;
      const image = req.file?.path || null;
      const quote = new Quote({ text, author, date, image });
      await quote.save();
      res.status(201).json(quote);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
);

app.delete("/api/quotes/:id", authenticateToken, async (req, res) => {
  try {
    await Quote.findByIdAndDelete(req.params.id);
    res.json({ message: "Quote deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.put("/api/quotes/:id", authenticateToken, async (req, res) => {
  try {
    const { text, author, date } = req.body;
    const updateData = { text, author, date };

    if (req.file) {
      updateData.image = `/uploads/${req.file.filename}`;
    }

    const quote = await Quote.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });
    if (!quote) {
      return res.status(404).json({ message: "Quote not found" });
    }
    res.json(quote);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// Past events routes
app.get("/api/past-events", async (req, res) => {
  try {
    const pastEvents = await PastEvent.find().sort({ date: -1 });
    res.json(pastEvents);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

const uploadPastMedia = [
  uploadPastEvent.array("images", 20), // images → CloudinaryStorage for images
  uploadPastEventVideo.array("videos", 5), // videos → CloudinaryStorage for videos
];

app.post(
  "/api/past-events",
  authenticateToken,
  uploadPastMedia,
  async (req, res) => {
    try {
      const {
        title,
        description,
        date,
        location,
        activities,
        impact,
        attendees,
        highlights,
        category,
        testimonials,
      } = req.body;

      const images = (req.files.images || []).map((f) => f.path);
      const videos = (req.files.videos || []).map((f) => ({
        title: f.originalname,
        url: f.path,
        description: req.description, // or parse descriptions from req.body if you have them
      }));

      const pastEvent = new PastEvent({
        title,
        description,
        date,
        location,
        images,
        videos,
        activities: activities?.split(",").map((a) => a.trim()) || [],
        impact,
        attendees: attendees ? parseInt(attendees) : 0,
        highlights: highlights?.split(",").map((h) => h.trim()) || [],
        testimonials: testimonials ? JSON.parse(testimonials) : [],
        category,
      });

      await pastEvent.save();
      res.status(201).json(pastEvent);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
);

app.put(
  "/api/past-events/:id",
  authenticateToken,
  uploadPastMedia,
  async (req, res) => {
    try {
      const {
        title,
        description,
        date,
        location,
        activities,
        impact,
        attendees,
        highlights,
        category,
        keepExistingImages,
        keepExistingVideos,
        videoDescriptions,
      } = req.body;

        // FETCH ONCE if we need to merge either images or videos
      let existingEvent;
      if (keepExistingImages === "true" || keepExistingVideos === "true") {
        existingEvent = await PastEvent.findById(req.params.id);
        if (!existingEvent) {
          return res.status(404).json({ message: "Past event not found" });
        }
      }

      const updateData = {
        title,
        description,
        date,
        location,
        activities:
          typeof activities === "string"
            ? activities.split(",").map((a) => a.trim())
            : [],
        impact,
        attendees: attendees ? parseInt(attendees) : 0,
        highlights:
          typeof highlights === "string"
            ? highlights.split(",").map((h) => h.trim())
            : [],
        category,
      };

      // Handle images
      const newImages = req.files?.images?.map((file) => file.path) || [];
      if (keepExistingImages === "true") {
        // const existingEvent = await PastEvent.findById(req.params.id);
        // if (!existingEvent)
        //   return res.status(404).json({ message: "Event not found" });
        // const existingEvent = await PastEvent.findById(req.params.id);
        updateData.images = [...(existingEvent.images || []), ...newImages];
      } else {
        updateData.images = newImages;
      }

      // Handle videos
      const newVideoFiles = req.files?.videos || [];
      const videoDescriptionsArr = videoDescriptions
        ? JSON.parse(videoDescriptions)
        : [];

      const newVideos = newVideoFiles.map((file, index) => ({
        title: file.originalname,
        url: file.path,
        description: videoDescriptionsArr[index] || "",
      }));

      if (keepExistingVideos === "true") {
        // const existingEvent = await PastEvent.findById(req.params.id);
        updateData.videos = [...(existingEvent.videos || []), ...newVideos];
      } else {
        updateData.videos = newVideos;
      }

      const pastEvent = await PastEvent.findByIdAndUpdate(
        req.params.id,
        updateData,
        { new: true }
      );
      res.json(pastEvent);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
);

app.delete("/api/past-events/:id", authenticateToken, async (req, res) => {
  try {
    await PastEvent.findByIdAndDelete(req.params.id);
    res.json({ message: "Past event deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});
// Past events routes
// app.get("/api/past-events", async (req, res) => {
//   try {
//     const pastEvents = await PastEvent.find().sort({ date: -1 });
//     res.json(pastEvents);
//   } catch (error) {
//     res.status(500).json({ message: "Server error", error: error.message });
//   }
// });

// // Combine image and video upload middleware
// const uploadPastMedia = multer().fields([
//   { name: "images", maxCount: 20 },
//   { name: "videos", maxCount: 5 },
// ]);

// app.post(
//   "/api/past-events",
//   authenticateToken,
//   uploadPastMedia,
//   async (req, res) => {
//     try {
//       const {
//         title,
//         description,
//         date,
//         location,
//         activities,
//         impact,
//         attendees,
//         highlights,
//         category,
//         testimonials,
//       } = req.body;

//       // Upload images and videos separately
//       const imageUploadMiddleware = uploadPastEvent.array("images", 20);
//       const videoUploadMiddleware = uploadPastEventVideo.array("videos", 5);

//       imageUploadMiddleware(req, res, (imgErr) => {
//         if (imgErr)
//           return res
//             .status(400)
//             .json({ message: "Image upload failed", error: imgErr.message });

//         videoUploadMiddleware(req, res, async (vidErr) => {
//           if (vidErr)
//             return res
//               .status(400)
//               .json({ message: "Video upload failed", error: vidErr.message });

//           const images = req.files?.images?.map((file) => file.path) || [];
//           const videoFiles = req.files?.videos || [];

//           const videoDescriptions = req.body.videoDescriptions
//             ? JSON.parse(req.body.videoDescriptions)
//             : [];

//           const videos = videoFiles.map((file, index) => ({
//             title: file.originalname,
//             url: file.path,
//             description: videoDescriptions[index] || "",
//           }));

//           const activitiesArray =
//             typeof activities === "string"
//               ? activities.split(",").map((a) => a.trim())
//               : [];
//           const highlightsArray =
//             typeof highlights === "string"
//               ? highlights.split(",").map((h) => h.trim())
//               : [];
//           const testimonialArray = testimonials ? JSON.parse(testimonials) : [];

//           const pastEvent = new PastEvent({
//             title,
//             description,
//             date,
//             location,
//             images,
//             videos,
//             activities: activitiesArray,
//             impact,
//             attendees: attendees ? parseInt(attendees) : 0,
//             highlights: highlightsArray,
//             testimonials: testimonialArray,
//             category,
//           });

//           await pastEvent.save();
//           res.status(201).json(pastEvent);
//         });
//       });
//     } catch (error) {
//       res.status(500).json({ message: "Server error", error: error.message });
//     }
//   }
// );

// app.put(
//   "/api/past-events/:id",
//   authenticateToken,
//   uploadPastMedia,
//   async (req, res) => {
//     const videoUpload = uploadPastEventVideo.array("videos", 5);
//     const imageUpload = uploadPastEvent.array("images", 20);

//     imageUpload(req, res, (imgErr) => {
//       if (imgErr)
//         return res
//           .status(400)
//           .json({ message: "Image upload failed", error: imgErr.message });

//       videoUpload(req, res, async (vidErr) => {
//         if (vidErr)
//           return res
//             .status(400)
//             .json({ message: "Video upload failed", error: vidErr.message });

//         try {
//           const {
//             title,
//             description,
//             date,
//             location,
//             activities,
//             impact,
//             attendees,
//             highlights,
//             category,
//             keepExistingImages,
//             keepExistingVideos,
//             videoDescriptions,
//           } = req.body;

//           const updateData = {
//             title,
//             description,
//             date,
//             location,
//             activities:
//               typeof activities === "string"
//                 ? activities.split(",").map((a) => a.trim())
//                 : [],
//             impact,
//             attendees: attendees ? parseInt(attendees) : 0,
//             highlights:
//               typeof highlights === "string"
//                 ? highlights.split(",").map((h) => h.trim())
//                 : [],
//             category,
//           };

//           // Handle images
//           const newImages = req.files?.images?.map((file) => file.path) || [];
//           if (keepExistingImages === "true") {
//             const existingEvent = await PastEvent.findById(req.params.id);
//             updateData.images = [...(existingEvent.images || []), ...newImages];
//           } else {
//             updateData.images = newImages;
//           }

//           // Handle videos
//           const newVideoFiles = req.files?.videos || [];
//           const videoDescriptionsArr = videoDescriptions
//             ? JSON.parse(videoDescriptions)
//             : [];

//           const newVideos = newVideoFiles.map((file, index) => ({
//             title: file.originalname,
//             url: file.path,
//             description: videoDescriptionsArr[index] || "",
//           }));

//           if (keepExistingVideos === "true") {
//             const existingEvent = await PastEvent.findById(req.params.id);
//             updateData.videos = [...(existingEvent.videos || []), ...newVideos];
//           } else {
//             updateData.videos = newVideos;
//           }

//           const pastEvent = await PastEvent.findByIdAndUpdate(
//             req.params.id,
//             updateData,
//             { new: true }
//           );

//           res.json(pastEvent);
//         } catch (error) {
//           res
//             .status(500)
//             .json({ message: "Server error", error: error.message });
//         }
//       });
//     });
//   }
// );

// app.delete("/api/past-events/:id", authenticateToken, async (req, res) => {
//   try {
//     await PastEvent.findByIdAndDelete(req.params.id);
//     res.json({ message: "Past event deleted successfully" });
//   } catch (error) {
//     res.status(500).json({ message: "Server error", error: error.message });
//   }
// });

// Community member routes
app.post("/api/community/join", async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      age,
      occupation,
      location,
      interests,
      motivation,
      howDidYouHear,
      agreeToTerms,
    } = req.body;

    // Check if member already exists
    const existingMember = await CommunityMember.findOne({ email });
    if (existingMember) {
      return res
        .status(400)
        .json({ message: "You are already a member of our community" });
    }

    const member = new CommunityMember({
      firstName,
      lastName,
      email,
      phone,
      age,
      occupation,
      location,
      interests,
      motivation,
      howDidYouHear,
      agreeToTerms,
    });

    await member.save();

    res.status(201).json({
      message: "Welcome to the SSC community!",
      member: {
        id: member._id,
        firstName: member.firstName,
        lastName: member.lastName,
        email: member.email,
      },
      whatsappLink: "https://chat.whatsapp.com/your-group-link-here",
    });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "You are already a member of our community" });
    }
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.get("/api/community/members", authenticateToken, async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = status ? { status } : {};

    const members = await CommunityMember.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await CommunityMember.countDocuments(filter);

    res.json({
      members,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.put(
  "/api/community/members/:id/status",
  authenticateToken,
  async (req, res) => {
    try {
      const { status } = req.body;
      const member = await CommunityMember.findByIdAndUpdate(
        req.params.id,
        { status },
        { new: true }
      );

      if (!member) {
        return res.status(404).json({ message: "Member not found" });
      }

      res.json(member);
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
);

app.delete(
  "/api/community/members/:id",
  authenticateToken,
  async (req, res) => {
    try {
      await CommunityMember.findByIdAndDelete(req.params.id);
      res.json({ message: "Member removed successfully" });
    } catch (error) {
      res.status(500).json({ message: "Server error", error: error.message });
    }
  }
);

app.get("/api/admin/dashboard-stats", authenticateToken, async (req, res) => {
  try {
    const admins = await Admin.find().sort({ createdAt: -1 });

    // Signups per day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    const signupGraph = [];

    for (let i = 0; i < 7; i++) {
      const day = new Date();
      day.setDate(sevenDaysAgo.getDate() + i);
      const nextDay = new Date(day);
      nextDay.setDate(day.getDate() + 1);

      const count = await Admin.countDocuments({
        createdAt: { $gte: day, $lt: nextDay },
      });

      signupGraph.push({
        date: day.toLocaleDateString("en-NG", { weekday: "short" }),
        signups: count,
      });
    }

    // Logins per day
    const loginGraph = [];

    for (let i = 0; i < 7; i++) {
      const day = new Date();
      day.setDate(sevenDaysAgo.getDate() + i);
      const nextDay = new Date(day);
      nextDay.setDate(day.getDate() + 1);

      const count = await Admin.countDocuments({
        loginHistory: {
          $elemMatch: {
            timestamp: { $gte: day, $lt: nextDay },
          },
        },
      });

      loginGraph.push({
        date: day.toLocaleDateString("en-NG", { weekday: "short" }),
        logins: count,
      });
    }

    const recentUsers = admins.map((admin) => ({
      name: admin.name,
      email: admin.email,
      signupDate: admin.createdAt,
      lastLogin: admin.lastLogin,
      location:
        admin.loginHistory?.[admin.loginHistory.length - 1]?.location || "N/A",
    }));

    res.json({
      signupGraph,
      loginGraph,
      recentUsers,
      totalAdmins: admins.length,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
