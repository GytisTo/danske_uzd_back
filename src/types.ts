export const EMPLOYMENT_TYPES = [
  "Permanent",
  "Temporary",
  "Self-employed",
  "Retired",
  "Student",
] as const;

export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

export const PROPERTY_TYPES = ["Apartment", "House", "Vacation Home"] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const CO_APPLICANT_OPTIONS = ["Yes", "No"] as const;
export type CoApplicant = (typeof CO_APPLICANT_OPTIONS)[number];

export type LoanApplicationFormValues = {
  personalNumber: string;
  email: string;
  phone: string;
  monthlyIncome: number; // before tax, mimimum 15, 000 SEK
  employmentType: EmploymentType;
  requestedLoanAmount: number; // range 100, 000 - 10, 000, 000 SEK
  propertyType: PropertyType;
  coApplicant: CoApplicant;

  // only when coApplicant is "Yes"
  coApplicantMonthlyIncome?: number; // Required. Minimum 10,000 SEK
  coApplicantEmploymentType?: EmploymentType; // Required.
};

export type PreQualificationResponse = {
  status: "approved" | "review" | "declined";
  message: string;
  maxLoanAmount: number;
  requestedAmount: number;
};
