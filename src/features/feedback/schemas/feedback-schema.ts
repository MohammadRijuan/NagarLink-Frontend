import { z } from "zod";

export const createFeedbackSchema = z.object({
  assignmentId: z.string().uuid(),
  rating: z.coerce.number().int().min(1, "Choose a rating").max(5),
  comment: z.string().trim().max(2000).optional(),
});

export type CreateFeedbackValues = z.infer<typeof createFeedbackSchema>;
