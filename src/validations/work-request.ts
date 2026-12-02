import { z } from "zod";

const requiredText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .max(max, `${label} must be ${max} characters or fewer.`);

export const createWorkRequestSchema = z.object({
  title: requiredText(200, "Title"),
  description: z
    .string()
    .trim()
    .min(1, "Description is required.")
    .max(10000, "Description must be 10000 characters or fewer."),
  division: requiredText(100, "Division"),
  city: requiredText(100, "City"),
  address: requiredText(500, "Address"),
  postalCode: requiredText(20, "Postal code"),
  phone: z
    .string()
    .trim()
    .min(6, "Phone must be at least 6 characters.")
    .max(20, "Phone must be 20 characters or fewer."),
  departmentId: z.string().trim().uuid("Select a valid department."),
});

export const updateWorkRequestSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required.")
      .max(200, "Title must be 200 characters or fewer.")
      .optional(),
    description: z
      .string()
      .trim()
      .min(1, "Description is required.")
      .max(10000, "Description must be 10000 characters or fewer.")
      .optional(),
    division: z
      .string()
      .trim()
      .min(1, "Division is required.")
      .max(100, "Division must be 100 characters or fewer.")
      .optional(),
    city: z
      .string()
      .trim()
      .min(1, "City is required.")
      .max(100, "City must be 100 characters or fewer.")
      .optional(),
    postalCode: z
      .string()
      .trim()
      .max(20, "Postal code must be 20 characters or fewer.")
      .optional(),
    phone: z
      .string()
      .trim()
      .min(6, "Phone must be at least 6 characters.")
      .max(20, "Phone must be 20 characters or fewer.")
      .optional(),
  })
  .refine((value) => Object.values(value).some((item) => item !== undefined), {
    message: "Change at least one field.",
  });
