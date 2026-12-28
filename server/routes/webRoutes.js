import express from "express";

import protect from "../middleware/authMiddleware.js";
import { aiLimiter } from "../middleware/rateLimit.js";
import { addWebDocument } from "../controllers/webControllers.js";

const router = express.Router();

router.post("/", protect, aiLimiter, addWebDocument);

export default router;