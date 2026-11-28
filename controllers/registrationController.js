import Event from "../models/Event.js";
import Registration from "../models/Registration.js";
import mongoose from "mongoose";

// Register attendee for an event
export const createRegistration = async (req, res) => {
  try {
    const { name, email, phone, organization } = req.body;
    const eventId = req.params.id;

    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    if (!event.registrationOpen) {
      return res
        .status(400)
        .json({ message: "Registration is closed for this event" });
    }

    if (event.currentAttendees >= event.maxAttendees) {
      return res.status(400).json({ message: "Event is full" });
    }

    // Prevent duplicate registration
    const existing = await Registration.findOne({ eventId, email });
    if (existing) {
      return res
        .status(400)
        .json({ message: "You are already registered for this event" });
    }

    const registration = new Registration({
      eventId,
      name,
      email,
      phone,
      organization,
    });
    await registration.save();

    // Increment attendee count
    await Event.updateOne({ _id: eventId }, { $inc: { currentAttendees: 1 } });

    res.status(201).json({ message: "Registration successful", registration });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all registrations (admin only)
export const getRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find()
      .populate("eventId", "title date location")
      .sort({ registrationDate: -1 });
    res.json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get registrations for one event
export const getEventRegistrations = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    const registrations = await Registration.find({
      eventId: id,
    }).sort({ registrationDate: -1 });

    res.status(200).json(registrations);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Export registrations as CSV
export const exportRegistrations = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    const registrations = await Registration.find({ eventId: id })
      .populate("eventId", "title date location")
      .sort({ registrationDate: -1 });

    const event = await Event.findById(req.params.id);

    const csvHeader = "Name,Email,Phone,Organization,Registration Date\n";
    const csvContent = registrations
      .map(
        (reg) =>
          `"${reg.name}","${reg.email}","${reg.phone}","${
            reg.organization || ""
          }","${new Date(reg.registrationDate).toLocaleDateString()}"`
      )
      .join("\n");

    const csv = csvHeader + csvContent;

    res.setHeader("Content-Type", "text/csv");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${event.title}-registrations.csv"`
    );
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Send bulk email (simulation)
export const sendBulkEmail = async (req, res) => {
  try {
    const { subject, message } = req.body;
    const registrations = await Registration.find({ eventId: req.params.id });

    const emailData = {
      recipients: registrations.map((r) => r.email),
      subject,
      message,
      totalRecipients: registrations.length,
    };

    res.json({
      message: "Bulk email prepared successfully",
      emailData,
      note: "In production, integrate with SendGrid, Mailgun, etc.",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete registration
export const deleteRegistration = async (req, res) => {
  try {
    await Registration.findByIdAndDelete(req.params.id);
    res.json({ message: "Registration deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
