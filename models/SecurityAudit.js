
import mongoose from "mongoose";

const AUDIT_RETENTION_DAYS = 180;

const securityAuditSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },

    event: {
      type: String,
      required: true,
      enum: [
        "otp_attempt_limit_exceeded",
        "otp_resend_limit_exceeded",
        "admin_password_reset",
      ],
    },

    reason: {
      type: String,
      required: true,
    },

    ip: {
      type: String,
      default: "Unknown",
    },

    userAgent: {
      type: String,
      default: "Unknown",
    },

    occurredAt: {
      type: Date,
      default: Date.now,
    },

    // MongoDB automatically expires this document
    // after the specified retention date.
    expiresAt: {
      type: Date,
      default: () =>
        new Date(Date.now() + AUDIT_RETENTION_DAYS * 24 * 60 * 60 * 1000),
    },
  },
  { timestamps: true },
);

// Expire records when expiresAt is reached.
securityAuditSchema.index(
  { expiresAt: 1 },
  { expireAfterSeconds: 0 }
);

export default mongoose.model("SecurityAudit", securityAuditSchema);
