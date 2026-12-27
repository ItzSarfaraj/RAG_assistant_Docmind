import mongoose from "mongoose";

// Each answer keeps a snapshot of its question, so a review page still works
// even if the quiz is deleted later.
const answerSchema = new mongoose.Schema(
  {
    questionId: mongoose.Schema.Types.ObjectId,
    type: { type: String, enum: ["mcq", "written"] },
    prompt: String,
    options: [String],
    correctIndex: Number,
    modelAnswer: String,
    explanation: String,
    selectedIndex: Number, // mcq
    text: String, // written
    score: { type: Number, default: 0 },
    maxScore: { type: Number, default: 0 },
    isCorrect: Boolean, // mcq
    feedback: String,
    coveredPoints: [String],
    missedPoints: [String],
    graded: { type: Boolean, default: true }, // false if the AI grader failed
  },
  { _id: false },
);

const quizAttemptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", required: true, index: true },
    // Copied from the quiz so progress queries don't need a join.
    subject: String,
    topic: String,
    level: String,
    quizType: String,
    answers: [answerSchema],
    totalScore: { type: Number, default: 0 },
    maxScore: { type: Number, default: 0 },
    percent: { type: Number, default: 0 },
    ungradedCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

quizAttemptSchema.index({ user: 1, createdAt: -1 });

export default mongoose.model("QuizAttempt", quizAttemptSchema);