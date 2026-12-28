import express from "express";
import { aiLimiter } from "../middleware/rateLimit.js";

import {
  chatWithDocument,
} from "../controllers/chatController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  aiLimiter,
  chatWithDocument
);

export default router;