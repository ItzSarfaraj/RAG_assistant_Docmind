import express from "express";

import protect from "../middleware/authMiddleware.js";
import { aiLimiter } from "../middleware/rateLimit.js";

import {
  generateNotes,
  getNotes,
  getNote,
  deleteNote,
} from "../controllers/noteController.js";

const router = express.Router();

router.get("/", protect, getNotes);

router.post("/generate", protect,aiLimiter, generateNotes);

router.get("/:noteId", protect, getNote);

router.delete("/:noteId", protect, deleteNote);

export default router;
