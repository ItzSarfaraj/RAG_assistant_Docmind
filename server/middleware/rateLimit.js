import { rateLimit } from "express-rate-limit";

// Login and register: counted per IP, failed attempts only
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { message: "Too many attempts. Try again in 15 minutes." },
});

// AI routes: counted per logged-in user, so use it AFTER the auth middleware
export const aiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 20,
  keyGenerator: (req) => req.user.id,
  message: { message: "Too many AI requests. Please wait a minute." },
});