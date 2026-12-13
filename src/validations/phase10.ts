import { z } from "zod";

export const createFeedbackSchema = z.object({
  assignmentId: z.string().uuid("Select a completed assignment."),
  rating: z
    .number()
    .int("Choose a whole number of stars.")
    .min(1, "Choose at least one star.")
    .max(5, "Rating cannot exceed five stars."),
  comment: z
    .string()
    .max(2000, "Comment must be 2,000 characters or fewer.")
    .optional(),
});
