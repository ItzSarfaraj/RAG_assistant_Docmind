import express from "express";
import searchController from "../controllers/searchController.js";
import authMiddleware from "../middleware/authMiddleware.js";
import { aiLimiter } from "../middleware/rateLimit.js";

const router = express.Router();

router.post("/", authMiddleware,aiLimiter, searchController);

export default router;