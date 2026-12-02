import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
    },

    name: {
      type: String,
      required: true,
    },

    role: {
      type: String,
      default: "admin",
    },

    // Existing accounts remain verified.
    // New registrations explicitly set this to false.
    isVerified: {
      type: Boolean,
      default: true,
    },

    otpHash: {
      type: String,
      default: null,
    },

    otpExpiresAt: {
      type: Date,
      default: null,
    },

    otpAttempts: {
      type: Number,
      default: 0,
    },

    otpResendCount: {
      type: Number,
      default: 0,
    },

    otpLastSentAt: {
      type: Date,
      default: null,
    },
    passwordResetOtpHash: {
      type: String,
      default: null,
    },
    passwordResetOtpExpiresAt: {
      type: Date,
      default: null,
    },
    passwordResetOtpAttempts: {
      type: Number,
      default: 0,
    },
    passwordResetOtpLastSentAt: {
      type: Date,
      default: null,
    },
    lastLogin: {
      type: Date,
    },

    loginHistory: [
      {
        timestamp: { type: Date },
        ip: { type: String },
        location: { type: String },
      },
    ],
  },
  { timestamps: true },
);

export default mongoose.model("Admin", adminSchema);
