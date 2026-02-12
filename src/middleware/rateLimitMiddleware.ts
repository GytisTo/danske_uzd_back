import rateLimit from "express-rate-limit";
import type { RateLimitRequestHandler } from "express-rate-limit";

export const rateLimitMiddleware = (
  seconds: number = 1,
): RateLimitRequestHandler =>
  rateLimit({
    windowMs: seconds * 1000,
    limit: 1,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
      ok: false,
      message: "Too many requests. Please wait.",
    },
  });
