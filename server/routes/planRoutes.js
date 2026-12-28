import express from "express";
import {
  generatePlan,
  createPlan,
  listPlans,
  getPlan,
  updatePlan,
  deletePlan,
  addWeek,
  updateWeek,
  deleteWeek,
  addTask,
  updateTask,
  deleteTask,
  getTaskSources, // new
} from "../controllers/planController.js";
import protect from "../middleware/authMiddleware.js";
import { aiLimiter } from "../middleware/rateLimit.js";

const router = express.Router();

router.post("/generate", protect, aiLimiter, generatePlan);
router.post("/", protect, createPlan);
router.get("/", protect, listPlans);

router.get("/:id", protect, getPlan);
router.patch("/:id", protect, updatePlan);
router.delete("/:id", protect, deletePlan);

router.post("/:id/weeks", protect, addWeek);
router.patch("/:id/weeks/:weekId", protect, updateWeek);
router.delete("/:id/weeks/:weekId", protect, deleteWeek);

router.post("/:id/weeks/:weekId/tasks", protect, addTask);
router.patch("/:id/weeks/:weekId/tasks/:taskId", protect, updateTask);
router.delete("/:id/weeks/:weekId/tasks/:taskId", protect, deleteTask);

// new
router.post(
  "/:id/weeks/:weekId/tasks/:taskId/sources",
  protect,
  aiLimiter,
  getTaskSources,
);

export default router;