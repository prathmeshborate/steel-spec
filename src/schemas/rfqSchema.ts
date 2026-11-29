// src/schemas/rfqSchema.ts
import { z } from "zod";

export const rfqFormSchema = z.object({
  companyName: z
    .string()
    .min(2, "Company name must be at least 2 characters")
    .max(100, "Company name is too long"),

  contactPerson: z
    .string()
    .min(2, "Contact person name is required"),

  workEmail: z
    .string()
    .email("Please enter a valid work email address"),

  phone: z
    .string()
    .regex(
      /^[6-9]\d{9}$/,
      "Enter a valid 10-digit Indian mobile number (without +91)"
    ),

  gstin: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(val.toUpperCase()),
      "Enter a valid 15-character GSTIN (e.g., 27AABCU9603R1ZM) or leave blank"
    ),

  deliveryCity: z
    .string()
    .min(2, "Delivery city/state is required for freight estimation"),

  notes: z
    .string()
    .max(500, "Notes cannot exceed 500 characters")
    .optional(),
});

// Automatically infer the TypeScript type from our Zod schema!
export type RFQFormData = z.infer<typeof rfqFormSchema>;