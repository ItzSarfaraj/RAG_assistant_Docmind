import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 200 },
  notes: { type: String, default: "", maxlength: 1000 },
  sources: mongoose.Schema.Types.Mixed,
  minutes: { type: Number, default: 45, min: 5, max: 600 },
  searchQuery: { type: String, default: "", maxlength: 150 },
  dueDate: String, // "YYYY-MM-DD", optional. A calendar date, so time zones never shift it.
  done: { type: Boolean, default: false },
  completedAt: Date,
});

const weekSchema = new mongoose.Schema({
  title: { type: String, required: true, maxlength: 150 },
  tasks: [taskSchema],
});

const studyPlanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    title: { type: String, required: true, maxlength: 120 },
    goal: { type: String, default: "", maxlength: 500 },
    subject: { type: String, default: "", maxlength: 80 },
    level: { type: String, enum: ["beginner", "intermediate", "advanced"], default: "beginner" },
    startDate: String, // "YYYY-MM-DD"
    endDate: String, // "YYYY-MM-DD"
    hoursPerWeek: { type: Number, default: 8, min: 1, max: 40 },
    status: { type: String, enum: ["active", "archived"], default: "active" },
    source: { type: String, enum: ["ai", "manual"], default: "manual" },
    documents: [{ type: mongoose.Schema.Types.ObjectId, ref: "Document" }],
    weeks: [weekSchema],
  },
  { timestamps: true },
);

studyPlanSchema.index({ user: 1, updatedAt: -1 });

export default mongoose.model("StudyPlan", studyPlanSchema);