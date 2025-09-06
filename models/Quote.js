import mongoose from "mongoose";

const quoteSchema = new mongoose.Schema(
  {
    text: { type: String },
    author: { type: String, default: "SSC Team" },
    date: { type: Date, default: Date.now },
    image: { type: String }, // Add image field for uploaded quote designs
  },
  { timestamps: true }
);

export default mongoose.model("Quote", quoteSchema);
