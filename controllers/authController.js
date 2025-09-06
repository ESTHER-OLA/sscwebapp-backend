import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import fetch from "node-fetch";
import Admin from "../models/Admin.js";

// Register
export const registerAdmin = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin)
      return res.status(400).json({ message: "Admin already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const admin = new Admin({ email, password: hashedPassword, name });
    await admin.save();

    const token = jwt.sign(
      { id: admin._id, email: admin.email },
      process.env.JWT_SECRET
    );

    res.status(201).json({
      token,
      admin: { id: admin._id, email: admin.email, name: admin.name },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Login
export const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email });

    if (!admin || !(await bcrypt.compare(password, admin.password))) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const ip =
      req.headers["x-forwarded-for"]?.split(",")[0] || req.socket.remoteAddress;

    let location = "Unknown";
    try {
      const geoRes = await fetch(`http://ip-api.com/json/${ip}`);
      const data = await geoRes.json();
      if (data.status === "success")
        location = `${data.city || "Unknown"}, ${data.country || "Unknown"}`;
    } catch {}

    admin.lastLogin = new Date();
    admin.loginHistory.push({ timestamp: new Date(), ip, location });
    await admin.save();

    const token = jwt.sign(
      { id: admin._id, email: admin.email },
      process.env.JWT_SECRET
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
    res.status(500).json({ message: "Server error", error: error.message });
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
