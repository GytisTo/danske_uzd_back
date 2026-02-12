import { z } from "zod";
import {
  CO_APPLICANT_OPTIONS,
  EMPLOYMENT_TYPES,
  PROPERTY_TYPES,
} from "./types";

const personalNumberSchema = z
  .string()
  .trim()
  .min(1, { message: "Personal number is required" })
  .regex(/^\d{8}-?\d{4}$/, { message: "Must be YYYYMMDD-XXXX or YYYYMMDDXXXX" })
  .refine(
    (value) => {
      const clean = value.replace("-", "");
      const year = Number(clean.slice(0, 4));
      const month = Number(clean.slice(4, 6));
      const day = Number(clean.slice(6, 8));

      const date = new Date(year, month - 1, day);
      const currentYear = new Date().getFullYear();

      const isValidDate =
        date.getFullYear() === year &&
        date.getMonth() === month - 1 &&
        date.getDate() === day;

      const isNotFutureYear = year <= currentYear;

      return isValidDate && isNotFutureYear;
    },
    { message: "Invalid date or year cannot be in the future" },
  );

const swedishMobileRegex = /^(?:\+46\d{9}|07\d{8})$/;

export const preQualificationSchema = z
  .object({
    personalNumber: personalNumberSchema,

    email: z.email({ message: "Invalid email format" }),

    phone: z
      .string()
      .trim()
      .min(1, { message: "Phone is required" })
      .regex(swedishMobileRegex, {
        message: "Must be +46XXXXXXXXX or 07XXXXXXXX (10 digits local)",
      }),

    monthlyIncome: z.coerce
      .number({ message: "Monthly income is required" })
      .min(15000, { message: "Minimum 15,000 SEK" }),

    employmentType: z.enum(EMPLOYMENT_TYPES, {
      message: "Employment type is required",
    }),

    requestedLoanAmount: z.coerce
      .number({ message: "Requested loan amount is required" })
      .min(100000, { message: "Minimum 100,000 SEK" })
      .max(10000000, { message: "Maximum 10,000,000 SEK" }),

    propertyType: z.enum(PROPERTY_TYPES, {
      message: "Property type is required",
    }),

    coApplicant: z.enum(CO_APPLICANT_OPTIONS, {
      message: "Co-applicant is required",
    }),

    coApplicantMonthlyIncome: z.coerce.number().optional(),
    coApplicantEmploymentType: z.enum(EMPLOYMENT_TYPES).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.coApplicant !== "Yes") return;

    const income = data.coApplicantMonthlyIncome;

    if (income == null || Number.isNaN(income)) {
      ctx.addIssue({
        code: "custom",
        path: ["coApplicantMonthlyIncome"],
        message: "Co-applicant monthly income is required",
      });
    } else if (income < 10000) {
      ctx.addIssue({
        code: "custom",
        path: ["coApplicantMonthlyIncome"],
        message: "Minimum 10,000 SEK",
      });
    }

    if (!data.coApplicantEmploymentType) {
      ctx.addIssue({
        code: "custom",
        path: ["coApplicantEmploymentType"],
        message: "Co-applicant employment type is required",
      });
    }
  });
