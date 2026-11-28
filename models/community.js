import mongoose from "mongoose";

const communityMemberSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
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

export default mongoose.model("CommunityMember", communityMemberSchema);
