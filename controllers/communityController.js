import CommunityMember from "../models/community.js";

// @desc    Add new community member
// @route   POST /api/community/join
// @access  Public
export const createMember = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      phone,
      age,
      occupation,
      location,
      interests,
      motivation,
      howDidYouHear,
      agreeToTerms,
    } = req.body;

    // Check if member already exists
    const existingMember = await CommunityMember.findOne({ email });
    if (existingMember) {
      return res
        .status(400)
        .json({ message: "You are already a member of our community" });
    }

    const member = new CommunityMember({
      firstName,
      lastName,
      email,
      phone,
      age,
      occupation,
      location,
      interests,
      motivation,
      howDidYouHear,
      agreeToTerms,
    });

    await member.save();

    res.status(201).json({
      message: "Welcome to the SSC community!",
      member: {
        id: member._id,
        firstName: member.firstName,
        lastName: member.lastName,
        email: member.email,
      },
      whatsappLink: "https://chat.whatsapp.com/your-group-link-here",
    });
  } catch (error) {
    if (error.code === 11000) {
      return res
        .status(400)
        .json({ message: "You are already a member of our community" });
    }
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Get community members with pagination & filter
// @route   GET /api/community/members
// @access  Private (admin)
export const getMembers = async (req, res) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const filter = status ? { status } : {};

    const members = await CommunityMember.find(filter)
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await CommunityMember.countDocuments(filter);

    res.json({
      members,
      totalPages: Math.ceil(total / limit),
      currentPage: Number(page),
      total,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Update member status
// @route   PUT /api/community/members/:id/status
// @access  Private (admin)
export const updateMemberStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const member = await CommunityMember.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!member) {
      return res.status(404).json({ message: "Member not found" });
    }

    res.json(member);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc    Delete community member
// @route   DELETE /api/community/members/:id
// @access  Private (admin)
export const deleteMember = async (req, res) => {
  try {
    await CommunityMember.findByIdAndDelete(req.params.id);
    res.json({ message: "Member removed successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
