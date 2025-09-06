import Event from "../models/Event.js";
import PastEvent from "../models/PastEvent.js";
import Registration from "../models/Registration.js";

// Utility function to move expired events into PastEvent
export const moveExpiredEvents = async () => {
  try {
    const now = new Date();
    const expiredEvents = await Event.find({ date: { $lt: now } });

    for (const event of expiredEvents) {
      // Check if already moved
      const alreadyMoved = await PastEvent.findOne({
        title: event.title,
        date: event.date,
        location: event.location,
      });
      if (alreadyMoved) continue;

      // Fetch all registrations (attendees)
      const registrations = await Registration.find({ eventId: event._id });

      // Transform registrations into attendees format
      const attendees = registrations.map((reg) => ({
        name: reg.name,
        email: reg.email,
        phone: reg.phone,
        organization: reg.organization || "",
      }));

      // Create new PastEvent entry
      const pastEvent = new PastEvent({
        title: event.title,
        description: event.description,
        date: event.date,
        location: event.location,
        coverImage: event.image || null,
        images: [],
        videos: [],
        activities: [],
        impact: "",
        attendees, // ✅ full details
        attendeeCount: attendees.length, // ✅ total count
        highlights: [],
        testimonials: [],
        category: event.category,
      });

      await pastEvent.save();

      // Mark event as completed
      event.status = "completed";
      event.registrationOpen = false;
      await event.save();
    }
  } catch (error) {
    console.error("Error moving expired events:", error.message);
  }
};
