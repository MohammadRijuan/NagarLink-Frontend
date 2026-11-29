import { z } from "zod";

export const createWorkRequestSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(200),
  description: z.string().trim().min(1, "Description is required").max(10000),
  division: z.string().trim().min(1, "Division is required").max(100),
  city: z.string().trim().min(1, "City is required").max(100),
  address: z.string().trim().min(1, "Address is required").max(500),
  postalCode: z.string().trim().min(1, "Postal code is required").max(20),
  phone: z.string().trim().min(6, "Enter a valid phone number").max(20),
  departmentId: z.string().uuid("Select a department"),
});

export type CreateWorkRequestValues = z.infer<typeof createWorkRequestSchema>;
