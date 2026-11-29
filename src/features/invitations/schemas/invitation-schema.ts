import { z } from "zod";

export const respondToInvitationSchema = z.object({
  status: z.enum(["ACCEPTED", "REJECTED"]),
  responseNote: z.string().trim().max(1000).optional(),
});

export type RespondToInvitationValues = z.infer<
  typeof respondToInvitationSchema
>;

export const createInvitationSchema = z.object({
  requestId: z.string().uuid(),
  staffId: z.string().uuid(),
});

export type CreateInvitationValues = z.infer<typeof createInvitationSchema>;
