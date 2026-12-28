import express from "express";
import {
  createQuiz,
  getQuizzes,
  getQuiz,
  submitQuiz,
  getAttempts,
  getAttempt,
} from "../controllers/quizController.js";
import protect from "../middleware/authMiddleware.js";
import { aiLimiter } from "../middleware/rateLimit.js";

const router = express.Router();

router.post("/generate", protect, aiLimiter, createQuiz);
router.get("/", protect, getQuizzes);

// "attempts" routes must come before "/:id", or Express treats "attempts" as an id.
router.get("/attempts", protect, getAttempts);
router.get("/attempts/:attemptId", protect, getAttempt);

router.get("/:id", protect, getQuiz);
router.post("/:id/submit", protect, aiLimiter, submitQuiz);

export default router;