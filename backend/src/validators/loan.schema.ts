import { z } from "zod";

export const createLoanSchema = z.object({
  copyId: z.string().min(1),
  userId: z.string().min(1),
});

export type CreateLoanInput = z.infer<typeof createLoanSchema>;
