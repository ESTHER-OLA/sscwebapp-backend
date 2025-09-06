import mongoose from "mongoose";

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
        location: { type: String },
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("Admin", adminSchema);
