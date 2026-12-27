import QuizAttempt from "../models/QuizAttempt.js";
import Flashcard from "../models/Flashcard.js";
import {
  safeTimeZone,
  summarizeAttempts,
  summarizeFlashcards,
} from "../services/progressStats.js";

// GET /api/progress/summary?tz=Asia/Kolkata
export const getProgressSummary = async (req, res) => {
  try {
    const timeZone = safeTimeZone(req.query.tz);

    // Capped at the latest 1000 attempts. Plenty for one learner, and it
    // keeps this a single cheap query.
    const [attempts, flashcardSets] = await Promise.all([
      QuizAttempt.find({ user: req.user.id })
        .select("subject topic level percent createdAt")
        .sort({ createdAt: -1 })
        .limit(1000)
        .lean(),
      Flashcard.find({ user: req.user.id }).select("cards.box cards.dueDate").lean(),
    ]);

    res.json({
      timeZone,
      stats: summarizeAttempts(attempts, { timeZone }),
      flashcards: summarizeFlashcards(flashcardSets),
    });
  } catch (error) {
    console.error("getProgressSummary error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};