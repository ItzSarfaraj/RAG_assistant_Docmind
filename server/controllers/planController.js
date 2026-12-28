import mongoose from "mongoose";

import StudyPlan from "../models/StudyPlan.js";
import Document from "../models/Document.js";
import { generateStudyPlan,suggestSources } from "../services/ragService.js";
import { LEVELS } from "../services/quizGrader.js";
import { addDays, dayKey, safeTimeZone } from "../services/progressStats.js";
import {
  isValidDate,
  assignDueDates,
  planStats,
  tasksForToday,
} from "../services/planStats.js";

const MAX_PLANS = 30;
const MAX_WEEKS = 26;
const MAX_TASKS_PER_WEEK = 30;

const todayFor = (req) => dayKey(new Date(), safeTimeZone(req.query.tz));

// Single line of text: spaces collapsed, length capped.
const line = (value, max) =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim().slice(0, max) : "";
// Multi-line text (notes): keep line breaks.
const block = (value, max) => (typeof value === "string" ? value.trim().slice(0, max) : "");

const whole = (value, min, max, fallback) => {
  const n = parseInt(value, 10);
  return Number.isNaN(n) ? fallback : Math.min(max, Math.max(min, n));
};

const dateOrNull = (value) => (value === "" || value == null ? null : isValidDate(value) ? value : undefined);

const serializePlan = (plan, today) => {
  const obj = typeof plan.toObject === "function" ? plan.toObject() : plan;
  return { ...obj, stats: planStats(obj, today) };
};

const summarizePlan = (plan, today) => {
  const obj = typeof plan.toObject === "function" ? plan.toObject() : plan;
  const { weeks, documents, ...rest } = obj;
  return { ...rest, weekCount: weeks.length, stats: planStats(obj, today) };
};

// Finds the plan only if it belongs to the logged-in user.
const findOwnedPlan = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ message: "Plan not found." });
    return null;
  }
  const plan = await StudyPlan.findOne({ _id: req.params.id, user: req.user.id });
  if (!plan) res.status(404).json({ message: "Plan not found." });
  return plan;
};

const sendError = (res, error, label) => {
  console.error(`${label}:`, error);
  res.status(500).json({ message: "Something went wrong." });
};

// ---------------------------------------------------------------- create

// POST /api/plans/generate
export const generatePlan = async (req, res) => {
  try {
    const goal = line(req.body.goal, 500);
    const subject = line(req.body.subject, 80);
    const notes = block(req.body.notes, 1000);
    const level = LEVELS.includes(req.body.level) ? req.body.level : "beginner";
    const weeks = whole(req.body.weeks, 1, 12, 4);
    const hoursPerWeek = whole(req.body.hoursPerWeek, 1, 40, 8);
    const startDate = req.body.startDate ? req.body.startDate : todayFor(req);
    const documentIds = Array.isArray(req.body.documentIds) ? req.body.documentIds : [];

    if (goal.length < 3) {
      return res.status(400).json({ message: "Tell us what you want to achieve (at least 3 characters)." });
    }
    if (!isValidDate(startDate)) {
      return res.status(400).json({ message: "Start date is not valid." });
    }
    if (documentIds.length > 3 || !documentIds.every((id) => mongoose.isValidObjectId(id))) {
      return res.status(400).json({ message: "You can pick up to 3 valid sources." });
    }

    if ((await StudyPlan.countDocuments({ user: req.user.id })) >= MAX_PLANS) {
      return res.status(400).json({ message: `You can keep up to ${MAX_PLANS} plans. Delete one first.` });
    }

    // Every selected source must belong to the logged-in user.
    if (documentIds.length > 0) {
      const owned = await Document.countDocuments({ _id: { $in: documentIds }, user: req.user.id });
      if (owned !== new Set(documentIds.map(String)).size) {
        return res.status(404).json({ message: "One or more sources were not found." });
      }
    }

    let generated;
    try {
      generated = await generateStudyPlan({
        goal,
        subject,
        level,
        weeks,
        hoursPerWeek,
        notes,
        documentIds: documentIds.map(String),
      });
    } catch (error) {
      console.error("Plan generation failed:", error.response?.data?.detail || error.message);
      const missingIndex = error.response?.status === 404;
      return res.status(missingIndex ? 400 : 502).json({
        message: missingIndex
          ? "A selected source has no search index. Remove it and add it again."
          : "Could not generate the plan. Please try again.",
      });
    }

    const generatedWeeks = generated.weeks || [];
    if (generatedWeeks.length === 0) {
      return res.status(502).json({ message: "Could not generate the plan. Please try again." });
    }

    const plan = await StudyPlan.create({
      user: req.user.id,
      title: line(generated.title, 120) || goal.slice(0, 120),
      goal,
      subject,
      level,
      startDate,
      endDate: addDays(startDate, generatedWeeks.length * 7 - 1),
      hoursPerWeek,
      source: "ai",
      documents: documentIds,
      weeks: assignDueDates(startDate, generatedWeeks),
    });

    res.status(201).json({ plan: serializePlan(plan, todayFor(req)) });
  } catch (error) {
    sendError(res, error, "generatePlan error");
  }
};

// POST /api/plans   (a blank plan the student fills in)
export const createPlan = async (req, res) => {
  try {
    const title = line(req.body.title, 120);
    const weekCount = whole(req.body.weeks, 1, 12, 4);
    const startDate = req.body.startDate ? req.body.startDate : todayFor(req);

    if (title.length < 2) return res.status(400).json({ message: "Give your plan a title." });
    if (!isValidDate(startDate)) return res.status(400).json({ message: "Start date is not valid." });

    if ((await StudyPlan.countDocuments({ user: req.user.id })) >= MAX_PLANS) {
      return res.status(400).json({ message: `You can keep up to ${MAX_PLANS} plans. Delete one first.` });
    }

    const plan = await StudyPlan.create({
      user: req.user.id,
      title,
      goal: line(req.body.goal, 500),
      subject: line(req.body.subject, 80),
      level: LEVELS.includes(req.body.level) ? req.body.level : "beginner",
      startDate,
      endDate: addDays(startDate, weekCount * 7 - 1),
      hoursPerWeek: whole(req.body.hoursPerWeek, 1, 40, 8),
      source: "manual",
      weeks: Array.from({ length: weekCount }, (_, i) => ({ title: `Week ${i + 1}`, tasks: [] })),
    });

    res.status(201).json({ plan: serializePlan(plan, todayFor(req)) });
  } catch (error) {
    sendError(res, error, "createPlan error");
  }
};

// ---------------------------------------------------------------- read

// GET /api/plans?tz=Asia/Kolkata
export const listPlans = async (req, res) => {
  try {
    const today = todayFor(req);
    const plans = await StudyPlan.find({ user: req.user.id }).sort({ updatedAt: -1 }).limit(60);
    const plain = plans.map((p) => (typeof p.toObject === "function" ? p.toObject() : p));

    res.json({
      plans: plain.map((p) => summarizePlan(p, today)),
      today: tasksForToday(plain, today),
      todayDate: today,
    });
  } catch (error) {
    sendError(res, error, "listPlans error");
  }
};

// GET /api/plans/:id
export const getPlan = async (req, res) => {
  try {
    const plan = await findOwnedPlan(req, res);
    if (!plan) return;
    res.json({ plan: serializePlan(plan, todayFor(req)) });
  } catch (error) {
    sendError(res, error, "getPlan error");
  }
};

// ---------------------------------------------------------------- edit the plan

// PATCH /api/plans/:id
export const updatePlan = async (req, res) => {
  try {
    const plan = await findOwnedPlan(req, res);
    if (!plan) return;
    const body = req.body;

    if (body.title !== undefined) {
      const title = line(body.title, 120);
      if (title.length < 2) return res.status(400).json({ message: "The title needs at least 2 characters." });
      plan.title = title;
    }
    if (body.goal !== undefined) plan.goal = line(body.goal, 500);
    if (body.subject !== undefined) plan.subject = line(body.subject, 80);
    if (body.level !== undefined) {
      if (!LEVELS.includes(body.level)) return res.status(400).json({ message: "Choose a valid level." });
      plan.level = body.level;
    }
    if (body.hoursPerWeek !== undefined) plan.hoursPerWeek = whole(body.hoursPerWeek, 1, 40, plan.hoursPerWeek);
    if (body.status !== undefined) {
      if (!["active", "archived"].includes(body.status)) {
        return res.status(400).json({ message: "Status must be active or archived." });
      }
      plan.status = body.status;
    }

    for (const field of ["startDate", "endDate"]) {
      if (body[field] !== undefined) {
        if (!isValidDate(body[field])) return res.status(400).json({ message: `${field} is not valid.` });
        plan[field] = body[field];
      }
    }
    if (plan.startDate && plan.endDate && plan.endDate < plan.startDate) {
      return res.status(400).json({ message: "The end date cannot be before the start date." });
    }

    await plan.save();
    res.json({ plan: serializePlan(plan, todayFor(req)) });
  } catch (error) {
    sendError(res, error, "updatePlan error");
  }
};

// DELETE /api/plans/:id
export const deletePlan = async (req, res) => {
  try {
    const plan = await findOwnedPlan(req, res);
    if (!plan) return;
    await StudyPlan.deleteOne({ _id: plan._id });
    res.json({ message: "Plan deleted." });
  } catch (error) {
    sendError(res, error, "deletePlan error");
  }
};

// ---------------------------------------------------------------- weeks

const findWeek = (plan, req, res) => {
  const week = mongoose.isValidObjectId(req.params.weekId) ? plan.weeks.id(req.params.weekId) : null;
  if (!week) res.status(404).json({ message: "Week not found." });
  return week;
};

// POST /api/plans/:id/weeks
export const addWeek = async (req, res) => {
  try {
    const plan = await findOwnedPlan(req, res);
    if (!plan) return;
    if (plan.weeks.length >= MAX_WEEKS) {
      return res.status(400).json({ message: `A plan can have up to ${MAX_WEEKS} weeks.` });
    }
    plan.weeks.push({ title: line(req.body.title, 150) || `Week ${plan.weeks.length + 1}`, tasks: [] });
    await plan.save();
    res.status(201).json({ plan: serializePlan(plan, todayFor(req)) });
  } catch (error) {
    sendError(res, error, "addWeek error");
  }
};

// PATCH /api/plans/:id/weeks/:weekId
export const updateWeek = async (req, res) => {
  try {
    const plan = await findOwnedPlan(req, res);
    if (!plan) return;
    const week = findWeek(plan, req, res);
    if (!week) return;

    const title = line(req.body.title, 150);
    if (title.length < 1) return res.status(400).json({ message: "The week needs a title." });
    week.title = title;
    await plan.save();
    res.json({ plan: serializePlan(plan, todayFor(req)) });
  } catch (error) {
    sendError(res, error, "updateWeek error");
  }
};

// DELETE /api/plans/:id/weeks/:weekId
export const deleteWeek = async (req, res) => {
  try {
    const plan = await findOwnedPlan(req, res);
    if (!plan) return;
    const week = findWeek(plan, req, res);
    if (!week) return;

    plan.weeks.pull(week._id);
    await plan.save();
    res.json({ plan: serializePlan(plan, todayFor(req)) });
  } catch (error) {
    sendError(res, error, "deleteWeek error");
  }
};

// ---------------------------------------------------------------- tasks

const findTask = (week, req, res) => {
  const task = mongoose.isValidObjectId(req.params.taskId) ? week.tasks.id(req.params.taskId) : null;
  if (!task) res.status(404).json({ message: "Task not found." });
  return task;
};

// POST /api/plans/:id/weeks/:weekId/tasks
export const addTask = async (req, res) => {
  try {
    const plan = await findOwnedPlan(req, res);
    if (!plan) return;
    const week = findWeek(plan, req, res);
    if (!week) return;

    const title = line(req.body.title, 200);
    if (!title) return res.status(400).json({ message: "The task needs a title." });
    if (week.tasks.length >= MAX_TASKS_PER_WEEK) {
      return res.status(400).json({ message: `A week can have up to ${MAX_TASKS_PER_WEEK} tasks.` });
    }

    const dueDate = dateOrNull(req.body.dueDate);
    if (dueDate === undefined) return res.status(400).json({ message: "Due date is not valid." });

    week.tasks.push({
      title,
      notes: block(req.body.notes, 1000),
      minutes: whole(req.body.minutes, 5, 600, 45),
      ...(dueDate && { dueDate }),
    });
    await plan.save();
    res.status(201).json({ plan: serializePlan(plan, todayFor(req)) });
  } catch (error) {
    sendError(res, error, "addTask error");
  }
};

// PATCH /api/plans/:id/weeks/:weekId/tasks/:taskId
// Any of: title, notes, minutes, dueDate, done, moveToWeekId
export const updateTask = async (req, res) => {
  try {
    const plan = await findOwnedPlan(req, res);
    if (!plan) return;
    const week = findWeek(plan, req, res);
    if (!week) return;
    const task = findTask(week, req, res);
    if (!task) return;
    const body = req.body;

    if (body.title !== undefined) {
      const title = line(body.title, 200);
      if (!title) return res.status(400).json({ message: "The task needs a title." });
      task.title = title;
    }
    if (body.notes !== undefined) task.notes = block(body.notes, 1000);
    if (body.minutes !== undefined) task.minutes = whole(body.minutes, 5, 600, task.minutes);
    if (body.dueDate !== undefined) {
      const dueDate = dateOrNull(body.dueDate);
      if (dueDate === undefined) return res.status(400).json({ message: "Due date is not valid." });
      task.dueDate = dueDate || undefined;
    }
    if (body.done !== undefined) {
      task.done = body.done === true;
      task.completedAt = task.done ? new Date() : undefined;
    }

    // Moving a task to another week
    if (body.moveToWeekId !== undefined && String(body.moveToWeekId) !== String(week._id)) {
      const target = mongoose.isValidObjectId(body.moveToWeekId) ? plan.weeks.id(body.moveToWeekId) : null;
      if (!target) return res.status(404).json({ message: "The target week was not found." });
      if (target.tasks.length >= MAX_TASKS_PER_WEEK) {
        return res.status(400).json({ message: `A week can have up to ${MAX_TASKS_PER_WEEK} tasks.` });
      }
      const moved = task.toObject();
      delete moved._id;
      week.tasks.pull(task._id);
      target.tasks.push(moved);
    }

    await plan.save();
    res.json({ plan: serializePlan(plan, todayFor(req)) });
  } catch (error) {
    sendError(res, error, "updateTask error");
  }
};

// DELETE /api/plans/:id/weeks/:weekId/tasks/:taskId
export const deleteTask = async (req, res) => {
  try {
    const plan = await findOwnedPlan(req, res);
    if (!plan) return;
    const week = findWeek(plan, req, res);
    if (!week) return;
    const task = findTask(week, req, res);
    if (!task) return;

    week.tasks.pull(task._id);
    await plan.save();
    res.json({ plan: serializePlan(plan, todayFor(req)) });
  } catch (error) {
    sendError(res, error, "deleteTask error");
  }
};

export const getTaskSources = async (req, res) => {
  try {
    const plan = await findOwnedPlan(req, res);
    if (!plan) return;
    const week = findWeek(plan, req, res);
    if (!week) return;
    const task = findTask(week, req, res);
    if (!task) return;

    if (task.sources) return res.json({ sources: task.sources });

    const sources = await suggestSources({
      topic: task.title,
      subject: (plan.subject || plan.title).slice(0, 120),
      level: plan.level,
    });

    await StudyPlan.updateOne(
      { _id: plan._id, user: req.user.id },
      { $set: { "weeks.$[w].tasks.$[t].sources": sources } },
      { arrayFilters: [{ "w._id": week._id }, { "t._id": task._id }] },
    );

    res.json({ sources });
  } catch (error) {
    console.error("getTaskSources error:", error.response?.data || error.message);
    res.status(502).json({ message: "Could not suggest sources. Please try again." });
  }
};