import mongoose from "mongoose";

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

export default mongoose.model("Officer", officerSchema);
