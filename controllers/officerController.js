import Officer from "../models/Officer.js";

// Get officers (with ?type filter)
export const getOfficers = async (req, res) => {
  try {
    const { type } = req.query;
    const filter = type ? { type } : {};
    const officers = await Officer.find(filter);
    res.json(officers);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Create officer (with image upload)
export const createOfficer = async (req, res) => {
  try {
    const { name, position, bio, type } = req.body;
    const image = req.file?.path || null;

    const officer = new Officer({ name, position, bio, type, image });
    await officer.save();

    res.status(201).json(officer);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update officer

export const updateOfficer = async (req, res) => {
  try {
    const { name, position, bio, type } = req.body;

    if (!["bot", "principal"].includes(type)) {
      return res.status(400).json({
        message: "Invalid officer type",
      });
    }

    const updateData = {
      name,
      position,
      bio,
      type,
    };

    // Only update the image if a new image was uploaded
    if (req.file) {
      updateData.image = req.file.path;
    }

    const officer = await Officer.findByIdAndUpdate(
      req.params.id,
      updateData,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!officer) {
      return res.status(404).json({
        message: "Officer not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Officer updated successfully",
      officer,
    });
  } catch (error) {
    console.error("Update officer error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update officer",
      error: error.message,
    });
  }
};

// Delete officer
export const deleteOfficer = async (req, res) => {
  try {
    await Officer.findByIdAndDelete(req.params.id);
    res.json({ message: "Officer deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
