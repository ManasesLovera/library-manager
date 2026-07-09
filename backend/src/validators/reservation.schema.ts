import { z } from "zod";

export const createReservationSchema = z.object({
  bookId: z.string().min(1),
});

export type CreateReservationInput = z.infer<typeof createReservationSchema>;
