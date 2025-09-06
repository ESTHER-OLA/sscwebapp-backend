import Quote from "../models/Quote.js";

// ✅ Create quote (with validation + image handling)
export const createQuote = async (req, res) => {
  try {
    const { text, author, date } = req.body;
    const image = req.file?.path || null;

    // Validate: must have text or image
    if (!text && !image) {
      return res.status(400).json({
        message: "Please provide either a quote text or an image.",
      });
    }

    const quote = new Quote({ text, author, date, image });
    await quote.save();
    res.status(201).json(quote);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ✅ Get all quotes (latest first)
export const getQuotes = async (req, res) => {
  try {
    const quotes = await Quote.find().sort({ date: -1 });
    res.json(quotes);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ✅ Get today’s quote (or latest fallback)
export const getTodayQuote = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);

    const quote = await Quote.findOne({
      date: { $gte: today, $lt: tomorrow },
    });

    if (!quote) {
      // fallback: latest quote
      const latestQuote = await Quote.findOne().sort({ date: -1 });
      return res.json(latestQuote);
    }

    res.json(quote);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ✅ Update quote by ID
export const updateQuote = async (req, res) => {
  try {
    const { text, author, date } = req.body;
    const updateData = { author, date };

    if (text) updateData.text = text;
    if (req.file) updateData.image = req.file.path;

    const quote = await Quote.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    });

    if (!quote) {
      return res.status(404).json({ message: "Quote not found" });
    }

    res.json(quote);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ✅ Delete quote
export const deleteQuote = async (req, res) => {
  try {
    await Quote.findByIdAndDelete(req.params.id);
    res.json({ message: "Quote deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
