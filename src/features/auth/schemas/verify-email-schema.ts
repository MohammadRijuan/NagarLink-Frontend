import { z } from "zod";

export const verifyEmailSchema = z
  .object({
    email: z.string().trim().toLowerCase().email(),
    otp: z.string().regex(/^\d{6}$/, "Enter the 6-digit code from your email."),
  })
  .strict();

export type VerifyEmailValues = z.infer<typeof verifyEmailSchema>;
