import PastEvent from "../models/PastEvent.js";
import Registration from "../models/Registration.js";

// Get all past events with attendees count + details
export const getPastEvents = async (req, res) => {
  try {
    const pastEvents = await PastEvent.find().sort({ date: -1 });

    // Attach attendee details & count
    const eventsWithAttendees = await Promise.all(
      pastEvents.map(async (event) => {
        const registrations = await Registration.find({ eventId: event._id });
        return {
          ...event.toObject(),
          attendeesCount: registrations.length,
          attendeesDetails: registrations,
        };
      }),
    );

    res.json(eventsWithAttendees);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Create new past event
export const createPastEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      location,
      activities,
      impact,
      attendees,
      highlights,
      category,
      testimonials,
    } = req.body;

    const videos = req.body.videos ? JSON.parse(req.body.videos) : [];

    const coverImage = req.files?.coverImage?.[0]?.path || null;
    const images = req.files?.images?.map((f) => f.path) || [];

    const pastEvent = new PastEvent({
      title,
      description,
      date,
      location,
      coverImage,
      images,
      videos,
      activities: activities?.split(",").map((a) => a.trim()) || [],
      impact,
      // CORRECT
      attendeeCount: attendees ? parseInt(attendees) : 0,

      // ALWAYS ARRAY
      attendees: [],
      highlights: highlights?.split(",").map((h) => h.trim()) || [],
      testimonials: testimonials ? JSON.parse(testimonials) : [],
      category,
    });

    await pastEvent.save();
    res.status(201).json(pastEvent);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update past event
export const updatePastEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      location,
      activities,
      impact,
      attendees,
      highlights,
      category,
      keepExistingImages,
      keepExistingVideos,
    } = req.body;

    let existingEvent;
    if (keepExistingImages === "true" || keepExistingVideos === "true") {
      existingEvent = await PastEvent.findById(req.params.id);
      if (!existingEvent) {
        return res.status(404).json({ message: "Past event not found" });
      }
    }

    const updateData = {
      title,
      description,
      date,
      location,
      activities:
        typeof activities === "string"
          ? activities.split(",").map((a) => a.trim())
          : [],
      impact,
      attendeeCount: attendees ? parseInt(attendees) : 0,
      highlights:
        typeof highlights === "string"
          ? highlights.split(",").map((h) => h.trim())
          : [],
      category,
    };

    // Handle images
    const newImages = req.files?.images?.map((f) => f.path) || [];
    updateData.images =
      keepExistingImages === "true" && existingEvent
        ? [...(existingEvent.images || []), ...newImages]
        : newImages;

    // Handle coverImage
    const coverImage = req.files?.coverImage?.[0]?.path;
    if (coverImage) {
      updateData.coverImage = coverImage;
    }

    // Handle videos
    const clientVideos = req.body.videos ? JSON.parse(req.body.videos) : [];
    updateData.videos =
      keepExistingVideos === "true" && existingEvent
        ? [...(existingEvent.videos || []), ...clientVideos]
        : clientVideos;

    const pastEvent = await PastEvent.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true },
    );

    res.json(pastEvent);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Delete past event
export const deletePastEvent = async (req, res) => {
  try {
    await PastEvent.findByIdAndDelete(req.params.id);
    res.json({ message: "Past event deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
