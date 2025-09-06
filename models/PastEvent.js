import mongoose from "mongoose";

const pastEventSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    date: { type: Date, required: true },
    location: { type: String, required: true },
    images: [{ type: String }],
    coverImage: { type: String, required: true },
    videos: [
      {
        title: { type: String },
        url: { type: String },
        description: { type: String },
      },
    ],
    activities: [{ type: String }],
    impact: { type: String },

    // ✅ Keep both
    attendees: [
      {
        name: { type: String, required: true },
        email: { type: String, required: true },
        phone: { type: String, required: true },
        organization: { type: String },
      },
    ],
    attendeeCount: { type: Number, default: 0 },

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

export default mongoose.model("PastEvent", pastEventSchema);
