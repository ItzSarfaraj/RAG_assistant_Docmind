import mongoose from "mongoose";

const questionSchema = new mongoose.Schema({
  type: { type: String, enum: ["mcq", "written"], required: true },
  prompt: { type: String, required: true },
  options: [String], // mcq only
  correctIndex: Number, // mcq only - never sent to the browser before submit
  modelAnswer: String, // written only - never sent before submit
  keyPoints: [String], // written only - never sent before submit
  explanation: String, // mcq only - shown in the review
  points: { type: Number, required: true },
});

const quizSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    subject: { type: String, required: true },
    topic: { type: String, required: true },
    level: { type: String, enum: ["beginner", "intermediate", "advanced"], required: true },
    quizType: { type: String, enum: ["mcq", "written", "mixed"], required: true },
    questions: [questionSchema],
    totalPoints: { type: Number, required: true },
  },
  { timestamps: true },
);

export default mongoose.model("Quiz", quizSchema);