import { z } from "zod";

export const copyStatusEnum = z.enum(["AVAILABLE", "LOANED", "RESERVED", "LOST", "MAINTENANCE"]);

export const updateCopySchema = z.object({
  status: copyStatusEnum,
});

export type UpdateCopyInput = z.infer<typeof updateCopySchema>;
