import { z } from "zod";

export const createStaffApplicationSchema = z.object({
  experience: z.coerce.number().int().min(0).max(80),
  experienceDetails: z.string().trim().min(1).max(5000),
  division: z.string().trim().min(1).max(100),
  district: z.string().trim().min(1).max(100),
  address: z.string().trim().min(1).max(500),
  postalCode: z.string().trim().min(1).max(20),
});

export type CreateStaffApplicationValues = z.infer<
  typeof createStaffApplicationSchema
>;
