import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { preQualificationSchema } from "./schema";
import { PreQualificationResponse } from "./types";
import { rateLimitMiddleware } from "./middleware/rateLimitMiddleware";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = Number(process.env.PORT) || 4000;
const APPROVED_MONTHS = Number(process.env.PREQUAL_APPROVED_MONTHS) || 60;
const REVIEW_MONTHS = Number(process.env.PREQUAL_REVIEW_MONTHS) || 84;

const allowedOrigins = (process.env.CORS_ORIGINS ?? "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);

      if (allowedOrigins.includes(origin)) return callback(null, true);

      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },
  }),
);

app.post("/api/pre-qualification", rateLimitMiddleware(1), (req, res) => {
  const parsed = preQualificationSchema.safeParse(req.body);

  if (!parsed.success) {
    const firstError = parsed.error.issues[0];

    return res.status(400).json({
      ok: false,
      field: firstError.path[0],
      message: firstError.message,
    });
  }

  const data = parsed.data;

  const baseIncome = data.monthlyIncome;
  const coIncome =
    data.coApplicant === "Yes" ? (data.coApplicantMonthlyIncome ?? 0) : 0;
  const totalIncome = baseIncome + coIncome;

  const requestedAmount = data.requestedLoanAmount;

  const approvedThreshold = requestedAmount / APPROVED_MONTHS;
  const reviewThreshold = requestedAmount / REVIEW_MONTHS;

  let status: PreQualificationResponse["status"];

  if (totalIncome >= approvedThreshold) status = "approved";
  else if (totalIncome >= reviewThreshold) status = "review";
  else status = "declined";

  const maxLoanAmount = totalIncome * APPROVED_MONTHS;

  const message =
    status === "approved"
      ? "Approved based on your income."
      : status === "review"
        ? "Review needed: your income is close to the approved threshold."
        : "Declined: your income is below the minimum threshold.";

  const response: PreQualificationResponse = {
    status,
    message,
    maxLoanAmount,
    requestedAmount,
  };

  return res.json(response);
});

app.listen(PORT, () => console.log(`API running: http://localhost:${PORT}`));
