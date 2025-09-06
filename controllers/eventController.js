import Event from "../models/Event.js";
import Registration from "../models/Registration.js";
import { moveExpiredEvents } from "../utils/migrateEvents.js";

// Get all events (with filters + migration)
export const getEvents = async (req, res) => {
  try {
    await moveExpiredEvents();
    const { status } = req.query;
    const filter = status ? { status } : {};
    const events = await Event.find(filter).sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Get only upcoming events
export const getUpcomingEvents = async (req, res) => {
  try {
    const events = await Event.find({
      status: "upcoming",
      date: { $gte: new Date() },
    }).sort({ date: 1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Create event (with upload)
export const createEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      location,
      category,
      maxAttendees,
      registrationOpen,
    } = req.body;

    const image = req.file?.path || null;
    const status = new Date(date) < new Date() ? "completed" : "upcoming";

    const event = new Event({
      title,
      description,
      date,
      location,
      category,
      maxAttendees,
      image,
      status,
      registrationOpen: registrationOpen !== "false",
    });

    await event.save();
    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Update event
export const updateEvent = async (req, res) => {
  try {
    const {
      title,
      description,
      date,
      location,
      category,
      maxAttendees,
      status,
      registrationOpen,
    } = req.body;

    const updateData = {
      title,
      description,
      date,
      location,
      category,
      maxAttendees,
      status,
      registrationOpen,
    };

    if (req.file) {
      updateData.image = req.file.path;
    }

    const event = await Event.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });
    res.json(event);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// Delete event (with registrations)
export const deleteEvent = async (req, res) => {
  try {
    await Event.findByIdAndDelete(req.params.id);
    await Registration.deleteMany({ eventId: req.params.id });
    res.json({ message: "Event deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
