import mongoose from "mongoose";

import Quiz from "../models/Quiz.js";
import QuizAttempt from "../models/QuizAttempt.js";
import { generateQuiz, evaluateWrittenAnswer } from "../services/ragService.js";
import Document from "../models/Document.js"
import {
  LEVELS,
  QUIZ_TYPES,
  WRITTEN_POINTS,
  sanitizeQuizForTaking,
  toQuizQuestions,
  gradeMcq,
  summarizeAttempt,
  mapWithConcurrency,
} from "../services/quizGrader.js";

const MAX_ANSWER_LENGTH = 4000;

const clean = (value) => (typeof value === "string" ? value.replace(/\s+/g, " ").trim() : "");

// POST /api/quizzes/generate
export const createQuiz = async (req, res) => {
  try {
        const documentIds = Array.isArray(req.body.documentIds)
      ? [...new Set(req.body.documentIds.map(String))]
      : [];

    if (documentIds.length > 3 || !documentIds.every((id) => mongoose.isValidObjectId(id))) {
      return res.status(400).json({ message: "Pick up to 3 valid sources." });
    }
    if (documentIds.length > 0) {
      const owned = await Document.countDocuments({
        _id: { $in: documentIds },
        user: req.user.id,
        status: "indexed",
      });
      if (owned !== documentIds.length) {
        return res.status(404).json({ message: "One or more sources were not found." });
      }
    }

    const fromDocuments = documentIds.length > 0;
    const focus = fromDocuments ? clean(req.body.topic).slice(0, 120) : "";
    const subject = fromDocuments ? "My documents" : clean(req.body.subject);
    const topic = fromDocuments ? focus || "Whole document" : clean(req.body.topic);
    const { level, quizType } = req.body;
    const count = Math.min(15, Math.max(3, parseInt(req.body.count, 10) || 10));

    if (subject.length < 2 || subject.length > 80) {
      return res.status(400).json({ message: "Subject must be 2 to 80 characters." });
    }
    if (topic.length < 2 || topic.length > 120) {
      return res.status(400).json({ message: "Topic must be 2 to 120 characters." });
    }
    if (!LEVELS.includes(level)) {
      return res.status(400).json({ message: "Choose a valid level." });
    }
    if (!QUIZ_TYPES.includes(quizType)) {
      return res.status(400).json({ message: "Choose a valid quiz type." });
    }

    let generated;
    try {
      generated = await generateQuiz({ subject, topic, level, quizType, count, documentIds, focus });
    } catch (error) {
      console.error("Quiz generation failed:", error.response?.data || error.message);
      return res.status(502).json({ message: "Could not generate the quiz. Please try again." });
    }

    const questions = toQuizQuestions(generated.questions || []);
    if (questions.length === 0) {
      return res.status(502).json({ message: "Could not generate the quiz. Please try again." });
    }

    const quiz = await Quiz.create({
      user: req.user.id,
      subject,
      topic,
      level,
      quizType,
      questions,
      totalPoints: questions.reduce((sum, q) => sum + q.points, 0),
    });

    res.status(201).json({ quiz: sanitizeQuizForTaking(quiz) });
  } catch (error) {
    console.error("createQuiz error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

// GET /api/quizzes
export const getQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ user: req.user.id })
      .select("subject topic level quizType totalPoints createdAt questions.type")
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({
      quizzes: quizzes.map((q) => ({
        _id: q._id,
        subject: q.subject,
        topic: q.topic,
        level: q.level,
        quizType: q.quizType,
        questionCount: q.questions.length,
        createdAt: q.createdAt,
      })),
    });
  } catch (error) {
    console.error("getQuizzes error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

// GET /api/quizzes/:id   (safe version: no answers)
export const getQuiz = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Quiz not found." });
    }
    const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user.id });
    if (!quiz) return res.status(404).json({ message: "Quiz not found." });

    res.json({ quiz: sanitizeQuizForTaking(quiz) });
  } catch (error) {
    console.error("getQuiz error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

// POST /api/quizzes/:id/submit
// body: { answers: [{ questionId, selectedIndex?, text? }] }
export const submitQuiz = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Quiz not found." });
    }
    const quiz = await Quiz.findOne({ _id: req.params.id, user: req.user.id });
    if (!quiz) return res.status(404).json({ message: "Quiz not found." });

    if (!Array.isArray(req.body.answers)) {
      return res.status(400).json({ message: "answers must be an array." });
    }

    const byQuestion = new Map(
      req.body.answers.map((a) => [String(a?.questionId), a]),
    );

    // Written answers are graded by the AI, at most 4 at a time.
    const answers = await mapWithConcurrency(quiz.questions, 4, async (question) => {
      const given = byQuestion.get(String(question._id)) || {};
      const base = {
        questionId: question._id,
        type: question.type,
        prompt: question.prompt,
      };

      if (question.type === "mcq") {
        return {
          ...base,
          options: question.options,
          correctIndex: question.correctIndex,
          explanation: question.explanation,
          ...gradeMcq(question, given.selectedIndex),
        };
      }

      const text = typeof given.text === "string" ? given.text.trim().slice(0, MAX_ANSWER_LENGTH) : "";
      const written = {
        ...base,
        modelAnswer: question.modelAnswer,
        text,
        maxScore: question.points,
      };

      if (!text) {
        return {
          ...written,
          score: 0,
          feedback: "No answer was provided.",
          missedPoints: question.keyPoints,
          graded: true,
        };
      }

      try {
        const result = await evaluateWrittenAnswer({
          question: question.prompt,
          modelAnswer: question.modelAnswer,
          keyPoints: question.keyPoints,
          userAnswer: text,
          maxPoints: WRITTEN_POINTS,
        });
        return {
          ...written,
          score: result.score,
          feedback: result.feedback,
          coveredPoints: result.covered_points,
          missedPoints: result.missed_points,
          graded: true,
        };
      } catch (error) {
        console.error("Answer evaluation failed:", error.response?.data || error.message);
        return {
          ...written,
          score: 0,
          feedback: "This answer could not be graded right now. It is not counted in your score.",
          graded: false,
        };
      }
    });

    const attempt = await QuizAttempt.create({
      user: req.user.id,
      quiz: quiz._id,
      subject: quiz.subject,
      topic: quiz.topic,
      level: quiz.level,
      quizType: quiz.quizType,
      answers,
      ...summarizeAttempt(answers),
    });

    res.status(201).json({ attempt });
  } catch (error) {
    console.error("submitQuiz error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

// GET /api/quizzes/attempts
export const getAttempts = async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({ user: req.user.id })
      .select("quiz subject topic level quizType totalScore maxScore percent createdAt")
      .sort({ createdAt: -1 })
      .limit(50);

    res.json({ attempts });
  } catch (error) {
    console.error("getAttempts error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};

// GET /api/quizzes/attempts/:attemptId   (full review, with correct answers)
export const getAttempt = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.attemptId)) {
      return res.status(404).json({ message: "Attempt not found." });
    }
    const attempt = await QuizAttempt.findOne({
      _id: req.params.attemptId,
      user: req.user.id,
    });
    if (!attempt) return res.status(404).json({ message: "Attempt not found." });

    res.json({ attempt });
  } catch (error) {
    console.error("getAttempt error:", error);
    res.status(500).json({ message: "Something went wrong." });
  }
};