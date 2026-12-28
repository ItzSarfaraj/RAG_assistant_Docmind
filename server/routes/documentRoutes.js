import express from "express";

import upload from "../config/multer.js";
import protect from "../middleware/authMiddleware.js";
import { aiLimiter } from "../middleware/rateLimit.js";

import {
  uploadDocument,
  getDocuments,
  deleteDocument,
  updateDocument,
  getDocumentFile
} from "../controllers/documentControllers.js";

import { addVideo } from "../controllers/videoController.js";

const router = express.Router();

router.post("/upload", protect,aiLimiter, upload.single("document"), uploadDocument);

router.post("/video", protect,aiLimiter, addVideo);

router.get("/", protect, getDocuments);

router.get("/:id/file", protect, getDocumentFile);

router.delete("/:id", protect, deleteDocument);

router.patch("/:id", protect, updateDocument);

export default router;
