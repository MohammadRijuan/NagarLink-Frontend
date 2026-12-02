import { z } from "zod";

export const respondInvitationSchema = z.object({
  status: z.enum(["ACCEPTED", "REJECTED"]),
  responseNote: z
    .string()
    .trim()
    .max(1000, "Response note must be 1000 characters or fewer.")
    .optional(),
});

export const createInvitationSchema = z.object({
  requestId: z.string().trim().uuid("Select a valid work request."),
  staffId: z.string().trim().uuid("Select a valid staff member."),
});

export const createQuotationSchema = z.object({
  requestId: z.string().trim().uuid("Select a valid work request."),
  proposedFee: z
    .number({ error: "Enter a proposed fee." })
    .finite("Enter a valid proposed fee.")
    .positive("Proposed fee must be greater than zero."),
});

export const updateQuotationSchema = z.object({
  proposedFee: z
    .number({ error: "Enter a proposed fee." })
    .finite("Enter a valid proposed fee.")
    .positive("Proposed fee must be greater than zero."),
});
