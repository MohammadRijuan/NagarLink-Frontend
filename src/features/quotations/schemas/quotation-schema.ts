import { z } from "zod";

export const createQuotationSchema = z.object({
  requestId: z.string().uuid(),
  proposedFee: z.coerce
    .number()
    .finite()
    .positive("Enter a fee greater than zero"),
});

export type CreateQuotationValues = z.infer<typeof createQuotationSchema>;
