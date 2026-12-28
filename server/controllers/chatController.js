import { streamQuestion } from "../services/ragService.js";
import mongoose from "mongoose";
import Document from "../models/Document.js";
import Chat from "../models/Chat.js";

const chatWithDocument = async (req, res) => {
  try {
    const { question, documentId } = req.body;

    if (!question?.trim()) {
      return res.status(400).json({
        message: "Question is required",
      });
    }

    if (!documentId) {
      return res.status(400).json({
        message: "Document ID is required",
      });
    }

    const document =
      mongoose.isValidObjectId(documentId) &&
      (await Document.findOne({
        _id: documentId,
        user: req.user.id,
        status: "indexed",
      }));

    if (!document) {
      return res.status(404).json({ message: "Document not found" });
    }

    const chat = await Chat.findOne({
      user: req.user.id,
      document: document._id,
    });
    const messages = chat?.messages ?? [];

    // The frontend saves the question before asking, so cut it off here
    const current = messages.findLastIndex(
      (m) => m.role === "user" && m.content === question.trim(),
    );

    const chatHistory = (current === -1 ? messages : messages.slice(0, current))
      .slice(-6)
      .map(({ role, content }) => ({ role, content: content.slice(0, 1500) }));

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    res.flushHeaders();

    await streamQuestion({
      question,
      documentId,
      k: 4,
      chatHistory,
      onChunk: (chunk) => {
        res.write(`data: ${JSON.stringify(chunk)}\n\n`);
      },
    });

    res.end();
  } catch (error) {
    console.error("Chat streaming error:", error);

    if (!res.headersSent) {
      return res.status(500).json({
        message: "Failed to process question",
      });
    }

    res.write(
      `data: ${JSON.stringify({
        type: "error",
        message: error.message,
      })}\n\n`,
    );

    res.end();
  }
};

export { chatWithDocument };
