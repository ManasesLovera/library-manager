import { z } from "zod";

export const createBookSchema = z
  .object({
    title: z.string().min(1),
    author: z.string().min(1),
    isbn: z.string().min(1),
    description: z.string().optional(),
    publishedYear: z.number().int().optional(),
  })
  .strict();

export const updateBookSchema = createBookSchema.partial();

export const listBooksQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
});

export type CreateBookInput = z.infer<typeof createBookSchema>;
export type UpdateBookInput = z.infer<typeof updateBookSchema>;
