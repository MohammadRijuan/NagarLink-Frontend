import { z } from "zod";

const requiredText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} is required.`)
    .max(max, `${label} must be ${max} characters or fewer.`);

const experience = z
  .string()
  .trim()
  .min(1, "Enter your years of experience.")
  .regex(/^\d+$/, "Enter a whole number.")
  .transform(Number)
  .pipe(
    z
      .number()
      .int()
      .min(0, "Experience cannot be less than 0.")
      .max(80, "Experience cannot exceed 80 years."),
  );

export const staffApplicationSchema = z.object({
  experience,
  experienceDetails: requiredText(5000, "Experience details"),
  division: requiredText(100, "Division"),
  district: requiredText(100, "District"),
  address: requiredText(500, "Address"),
  postalCode: requiredText(20, "Postal code"),
});
