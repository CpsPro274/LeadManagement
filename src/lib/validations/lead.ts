import { z } from "zod";
import { LEAD_STATUSES } from "@/types/lead";

const optionalTrimmedString = z
  .string()
  .trim()
  .transform((val) => (val === "" ? null : val))
  .nullable()
  .optional();

const optionalDateString = z
  .string()
  .trim()
  .transform((val) => (val === "" ? null : val))
  .refine(
    (val) => val === null || /^\d{4}-\d{2}-\d{2}$/.test(val),
    "Follow-up date must be in YYYY-MM-DD format."
  )
  .nullable()
  .optional();

export const leadIdSchema = z.string().uuid("Invalid lead ID.");

export const createLeadSchema = z.object({
  full_name: z
    .string()
    .trim()
    .min(1, "Full name is required.")
    .max(150, "Full name must be 150 characters or fewer."),
  email: z
    .string()
    .trim()
    .min(1, "Email is required.")
    .email("Please enter a valid email address.")
    .max(254, "Email must be 254 characters or fewer."),
  contact_number: z
    .string()
    .trim()
    .min(1, "Contact number is required.")
    .min(7, "Contact number must be at least 7 characters.")
    .max(30, "Contact number must be 30 characters or fewer."),
  company_name: optionalTrimmedString,
  lead_source: optionalTrimmedString,
  status: z.enum(LEAD_STATUSES).default("New"),
  follow_up_date: optionalDateString,
  remarks: optionalTrimmedString,
});

export const updateLeadSchema = z
  .object({
    full_name: z
      .string()
      .trim()
      .min(1, "Full name cannot be empty.")
      .max(150, "Full name must be 150 characters or fewer.")
      .optional(),
    email: z
      .string()
      .trim()
      .min(1, "Email cannot be empty.")
      .email("Please enter a valid email address.")
      .max(254, "Email must be 254 characters or fewer.")
      .optional(),
    contact_number: z
      .string()
      .trim()
      .min(7, "Contact number must be at least 7 characters.")
      .max(30, "Contact number must be 30 characters or fewer.")
      .optional(),
    company_name: optionalTrimmedString,
    lead_source: optionalTrimmedString,
    status: z.enum(LEAD_STATUSES).optional(),
    follow_up_date: optionalDateString,
    remarks: optionalTrimmedString,
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided for update.",
  });

export const leadQuerySchema = z.object({
  search: z.string().trim().max(150).optional().default(""),
  status: z
    .union([z.literal("All"), z.literal(""), z.enum(LEAD_STATUSES)])
    .optional()
    .default("All"),
  sort: z.enum(["asc", "desc"]).optional().default("desc"),
  page: z.coerce.number().int().min(1).optional().default(1),
  pageSize: z.coerce.number().int().min(1).max(50).optional().default(10),
});

export type CreateLeadInput = z.infer<typeof createLeadSchema>;
export type UpdateLeadInput = z.infer<typeof updateLeadSchema>;
export type LeadQueryInput = z.infer<typeof leadQuerySchema>;
