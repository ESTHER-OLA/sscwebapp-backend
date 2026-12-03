import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import fetch from "node-fetch";
import Admin from "../models/Admin.js";
import { randomInt } from "crypto";
import SecurityAudit from "../models/SecurityAudit.js";
import sendEmail from "../config/mailer.js";

const OTP_MAX_ATTEMPTS = 5;
const OTP_MAX_RESENDS = 3;
const OTP_COOLDOWN = 60 * 1000; // 60 seconds

const getRequestDetails = (req) => ({
  ip: req.ip || "Unknown",
  userAgent: req.get("user-agent") || "Unknown",
});

// Record the security event, then remove the pending account.
const rejectPendingAdmin = async (admin, req, event, reason) => {
  await SecurityAudit.create({
    email: admin.email,
    event,
    reason,
    ...getRequestDetails(req),
  });

  await Admin.deleteOne({
    _id: admin._id,
    isVerified: false,
  });
};

// Register new admin
export const registerAdmin = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    if (!email || !password || !name) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters",
      });
    }

    if (!process.env.ADMIN_VERIFICATION_EMAIL) {
      return res.status(500).json({
        message: "Admin verification email is not configured",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingAdmin = await Admin.findOne({
      email: normalizedEmail,
    });

    if (existingAdmin) {
      return res.status(400).json({
        message: "Admin already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    // Generate a six-digit OTP
    const otp = randomInt(0, 1000000).toString().padStart(6, "0");

    // Store only the hashed OTP
    const otpHash = await bcrypt.hash(otp, 10);

    const admin = new Admin({
      email: normalizedEmail,
      password: hashedPassword,
      name,
      isVerified: false,
      otpHash,
      otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
      otpAttempts: 0,
      otpResendCount: 0,
      otpLastSentAt: new Date(),
    });

    await admin.save();

    try {
      await sendEmail({
        to: process.env.ADMIN_VERIFICATION_EMAIL,
        subject: "New Admin Account Verification",
        text: `A new admin account registration requires verification.
      
      Name: ${name}
      Email: ${normalizedEmail}
      
      Verification OTP: ${otp}
      
      This OTP expires in 10 minutes.
      Do not share this code with anyone except the person whose account you intend to approve.`,
      });
    } catch (emailError) {
      // Remove the pending account if the OTP email could not be sent.
      await Admin.findByIdAndDelete(admin._id);

      console.error("OTP email error:", emailError);

      return res.status(500).json({
        message: "Unable to send verification code. Please try again.",
      });
    }

    return res.status(201).json({
      message:
        "Registration received. A verification code has been sent to the admin email address.",
      requiresVerification: true,
      email: normalizedEmail,
    });
  } catch (error) {
    console.error("Admin registration error:", error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

// Verify admin OTP

export const verifyAdminOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        message: "Email and OTP are required",
      });
    }

    if (!/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        message: "Enter a valid six-digit OTP",
      });
    }

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!admin) {
      return res.status(404).json({
        message: "Account not found. Please register again.",
      });
    }

    if (admin.isVerified !== false) {
      return res.status(400).json({
        message: "This account is already verified",
      });
    }

    if (!admin.otpHash || !admin.otpExpiresAt) {
      return res.status(400).json({
        message: "No active OTP. Please request a new code.",
      });
    }

    if (admin.otpExpiresAt < new Date()) {
      return res.status(400).json({
        message: "OTP has expired. Please request a new code.",
      });
    }

    if (admin.otpAttempts >= OTP_MAX_ATTEMPTS) {
      await rejectPendingAdmin(
        admin,
        req,
        "otp_attempt_limit_exceeded",
        "Maximum incorrect OTP attempts exceeded",
      );

      return res.status(429).json({
        message:
          "Verification limit exceeded. Your pending account has been removed. You can start registration again.",
        accountDeleted: true,
      });
    }

    const isOTPValid = await bcrypt.compare(String(otp), admin.otpHash);

    if (!isOTPValid) {
      admin.otpAttempts += 1;

      const remainingAttempts = OTP_MAX_ATTEMPTS - admin.otpAttempts;

      if (remainingAttempts <= 0) {
        await rejectPendingAdmin(
          admin,
          req,
          "otp_attempt_limit_exceeded",
          "Maximum incorrect OTP attempts exceeded",
        );

        return res.status(429).json({
          message:
            "You have exceeded the maximum OTP attempts. Your pending account has been removed. You can register again.",
          accountDeleted: true,
        });
      }

      await admin.save();

      return res.status(400).json({
        message: "Incorrect verification code",
        remainingAttempts,
      });
    }

    admin.isVerified = true;
    admin.otpHash = null;
    admin.otpExpiresAt = null;
    admin.otpAttempts = 0;
    admin.otpResendCount = 0;
    admin.otpLastSentAt = null;

    await admin.save();

    return res.status(200).json({
      message: "Account verified successfully. You can now log in.",
    });
  } catch (error) {
    console.error("OTP verification error:", error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

export const resendAdminOTP = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!admin) {
      return res.status(404).json({
        message: "Account not found. Please register again.",
      });
    }

    if (admin.isVerified !== false) {
      return res.status(400).json({
        message: "This account is already verified",
      });
    }

    // Allow three resends after the initial OTP.
    if (admin.otpResendCount >= OTP_MAX_RESENDS) {
      await rejectPendingAdmin(
        admin,
        req,
        "otp_resend_limit_exceeded",
        "Maximum OTP resend limit exceeded",
      );

      return res.status(429).json({
        message:
          "You have exceeded the OTP resend limit. Your pending account has been removed. You can register again.",
        accountDeleted: true,
      });
    }

    // Enforce 60-second cooldown.
    if (admin.otpLastSentAt) {
      const elapsed = Date.now() - new Date(admin.otpLastSentAt).getTime();

      const remaining = OTP_COOLDOWN - elapsed;

      if (remaining > 0) {
        return res.status(429).json({
          message: `Please wait ${Math.ceil(remaining / 1000)} seconds before requesting another OTP.`,
          remainingSeconds: Math.ceil(remaining / 1000),
        });
      }
    }

    const otp = randomInt(0, 1000000).toString().padStart(6, "0");

    const otpHash = await bcrypt.hash(otp, 10);

    await transporter.sendMail({
      from: process.env.SMTP_FROM || process.env.SMTP_USER,
      to: process.env.ADMIN_VERIFICATION_EMAIL,
      subject: "Admin Account Verification - New OTP",
      text: `A new OTP has been requested.

Name: ${admin.name}
Email: ${admin.email}

New verification OTP: ${otp}

This OTP expires in 10 minutes.`,
    });

    admin.otpHash = otpHash;
    admin.otpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    admin.otpAttempts = 0;
    admin.otpResendCount += 1;
    admin.otpLastSentAt = new Date();

    await admin.save();

    return res.status(200).json({
      message: "A new OTP has been sent to the admin verification email.",
      remainingResends: OTP_MAX_RESENDS - admin.otpResendCount,
    });
  } catch (error) {
    console.error("Resend OTP error:", error);

    res.status(500).json({
      message: "Unable to resend OTP. Please try again.",
    });
  }
};

// Login
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await Admin.findOne({
      email: email?.trim().toLowerCase(),
    });

    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return res.status(400).json({
        message: "Invalid credentials",
      });
    }

    // Only block accounts explicitly marked as unverified.
    // Existing accounts remain unaffected.
    if (admin.isVerified === false) {
      return res.status(403).json({
        message: "Please verify your account before logging in.",
        requiresVerification: true,
        email: admin.email,
      });
    }

    const ip = req.ip || "Unknown";

    let location = "Unknown";

    try {
      const geoRes = await fetch(`http://ip-api.com/json/${ip}`);
      const data = await geoRes.json();

      if (data.status === "success") {
        location = `${data.city || "Unknown"}, ${data.country || "Unknown"}`;
      }
    } catch (error) {
      console.error("Location lookup failed:", error);
    }

    admin.lastLogin = new Date();
    admin.loginHistory.push({
      timestamp: new Date(),
      ip,
      location,
    });

    await admin.save();

    const token = jwt.sign(
      { id: admin._id, email: admin.email },
      process.env.JWT_SECRET,
      { expiresIn: "1d" },
    );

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
    console.error("Admin login error:", error);

    res.status(500).json({
      message: "Server error",
    });
  }
};

// Update own profile
export const updateAdmin = async (req, res) => {
  try {
    const { name, password } = req.body;
    const updates = {};

    if (name) updates.name = name;
    if (password) updates.password = await bcrypt.hash(password, 10);

    const admin = await Admin.findByIdAndUpdate(req.user.id, updates, {
      new: true,
    });

    if (!admin) return res.status(404).json({ message: "Admin not found" });

    res.json({
      message: "Profile updated",
      admin: { id: admin._id, email: admin.email, name: admin.name },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Delete own account
export const deleteAdmin = async (req, res) => {
  try {
    await Admin.findByIdAndDelete(req.user.id);
    res.json({ message: "Your account has been deleted" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Request password reset OTP
export const forgotAdminPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        message: "Please provide a valid email address.",
      });
    }
    console.log("FORGOT PASSWORD ENDPOINT HIT");

    console.log("REQUEST BODY:", {
      email: req.body?.email,
    });

    const normalizedEmail = email.trim().toLowerCase();

    const admin = await Admin.findOne({
      email: normalizedEmail,
    });

    // Use a generic response to avoid revealing registered email addresses.
    const genericResponse = {
      message:
        "If an eligible account exists with this email, a password reset code will be sent.",
    };

    if (!admin || admin.isVerified === false) {
      return res.status(200).json(genericResponse);
    }

    // Enforce a 60-second cooldown.
    if (admin.passwordResetOtpLastSentAt) {
      const elapsed =
        Date.now() - new Date(admin.passwordResetOtpLastSentAt).getTime();

      const remaining = OTP_COOLDOWN - elapsed;

      if (remaining > 0) {
        return res.status(200).json(genericResponse);
      }
    }

    // Generate a six-digit OTP.
    const otp = randomInt(0, 1000000).toString().padStart(6, "0");

    // Hash the OTP before storing it.
    const otpHash = await bcrypt.hash(otp, 10);

    admin.passwordResetOtpHash = otpHash;
    admin.passwordResetOtpExpiresAt = new Date(Date.now() + 10 * 60 * 1000);
    admin.passwordResetOtpAttempts = 0;
    admin.passwordResetOtpLastSentAt = new Date();

    await admin.save();

    console.log("ABOUT TO CALL RESEND");

    try {
      await sendEmail({
        to: admin.email,
        subject: "Sweet Savour Connect - Password Reset Code",
        text: `
Hello ${admin.name},

We received a request to reset your Sweet Savour Connect admin account password.

Your password reset code is:

${otp}

This code expires in 10 minutes.

If you did not request this password reset, please ignore this email. Your password will remain unchanged.

For your security, do not share this code with anyone.

Sweet Savour Connect Team
        `,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 520px; margin: auto; padding: 24px; color: #30232D;">
            <h2 style="color: #281326;">Password Reset Request</h2>

            <p>Hello ${admin.name},</p>

            <p>We received a request to reset your Sweet Savour Connect admin account password.</p>

            <p>Your password reset code is:</p>

            <div style="background: #F8EFE7; padding: 18px; text-align: center; border-radius: 8px; margin: 20px 0;">
              <h1 style="letter-spacing: 8px; color: #A66B45; margin: 0;">
                ${otp}
              </h1>
            </div>

            <p>This code expires in <strong>10 minutes</strong>.</p>

            <p>If you did not request this reset, you can safely ignore this email. Your password will remain unchanged.</p>

            <p style="color: #827780; font-size: 13px;">
              For your security, never share this code with anyone.
            </p>

            <p>Sweet Savour Connect Team</p>
          </div>
        `,
      });
    } catch (emailError) {
      // Clear the OTP if email delivery fails.
      admin.passwordResetOtpHash = null;
      admin.passwordResetOtpExpiresAt = null;
      admin.passwordResetOtpAttempts = 0;
      admin.passwordResetOtpLastSentAt = null;

      try {
        await admin.save();
      } catch (dbError) {
        console.error("Failed to clear password reset OTP:", dbError);
      }

      return res.status(500).json({
        message: "Unable to send password reset code. Please try again.",
        error:
          process.env.NODE_ENV === "development"
            ? emailError?.message || String(emailError)
            : undefined,
      });
    }

    return res.status(200).json(genericResponse);
  } catch (error) {
    console.error("FORGOT PASSWORD CONTROLLER ERROR:", error);

    return res.status(500).json({
      message: "Unable to process your request. Please try again.",
      error: process.env.NODE_ENV === "development" ? error.message : undefined,
    });
  }
};

// Verify OTP and reset admin password
export const resetAdminPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        message: "Email, OTP and new password are required.",
      });
    }

    if (!/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        message: "Enter a valid six-digit OTP.",
      });
    }

    if (typeof newPassword !== "string" || newPassword.length < 8) {
      return res.status(400).json({
        message: "Your new password must contain at least 8 characters.",
      });
    }

    const admin = await Admin.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!admin || admin.isVerified === false) {
      return res.status(400).json({
        message: "Invalid or expired password reset request.",
      });
    }

    if (!admin.passwordResetOtpHash || !admin.passwordResetOtpExpiresAt) {
      return res.status(400).json({
        message: "No active password reset code. Please request a new one.",
      });
    }

    if (admin.passwordResetOtpExpiresAt < new Date()) {
      admin.passwordResetOtpHash = null;
      admin.passwordResetOtpExpiresAt = null;
      admin.passwordResetOtpAttempts = 0;
      admin.passwordResetOtpLastSentAt = null;

      await admin.save();

      return res.status(400).json({
        message: "Your reset code has expired. Please request a new one.",
      });
    }

    // Limit incorrect OTP attempts.
    if (admin.passwordResetOtpAttempts >= OTP_MAX_ATTEMPTS) {
      admin.passwordResetOtpHash = null;
      admin.passwordResetOtpExpiresAt = null;
      admin.passwordResetOtpAttempts = 0;
      admin.passwordResetOtpLastSentAt = null;

      await admin.save();

      return res.status(429).json({
        message:
          "Too many incorrect attempts. Please request a new password reset code.",
      });
    }

    const isOTPValid = await bcrypt.compare(
      String(otp),
      admin.passwordResetOtpHash,
    );

    if (!isOTPValid) {
      admin.passwordResetOtpAttempts += 1;

      const remainingAttempts =
        OTP_MAX_ATTEMPTS - admin.passwordResetOtpAttempts;

      if (remainingAttempts <= 0) {
        admin.passwordResetOtpHash = null;
        admin.passwordResetOtpExpiresAt = null;
        admin.passwordResetOtpAttempts = 0;
        admin.passwordResetOtpLastSentAt = null;

        await admin.save();

        return res.status(429).json({
          message:
            "You have exceeded the maximum attempts. Please request a new reset code.",
          remainingAttempts: 0,
        });
      }

      await admin.save();

      return res.status(400).json({
        message: "Incorrect password reset code.",
        remainingAttempts,
      });
    }

    // Hash the new password.
    admin.password = await bcrypt.hash(newPassword, 12);

    // Invalidate the OTP immediately after successful use.
    admin.passwordResetOtpHash = null;
    admin.passwordResetOtpExpiresAt = null;
    admin.passwordResetOtpAttempts = 0;
    admin.passwordResetOtpLastSentAt = null;

    await admin.save();

    // Record the password reset event.
    await SecurityAudit.create({
      email: admin.email,
      event: "admin_password_reset",
      reason: "Admin password successfully reset using email OTP",
      ...getRequestDetails(req),
    });

    return res.status(200).json({
      message:
        "Your password has been reset successfully. You can now log in with your new password.",
    });
  } catch (error) {
    console.error("Reset password error:", error);

    return res.status(500).json({
      message: "Unable to reset password. Please try again.",
    });
  }
};
