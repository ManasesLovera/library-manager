import { prisma } from "../infrastructure/database/prisma";
import { ConflictError, NotFoundError } from "../errors/AppError";
import { CreateBookInput, UpdateBookInput } from "../validators/book.schema";

export async function listBooks(page: number, limit: number, search?: string) {
  const where = search
    ? {
        OR: [
          { title: { contains: search } },
          { author: { contains: search } },
          { isbn: { contains: search } },
        ],
      }
    : {};

  const [items, total] = await Promise.all([
    prisma.book.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "asc" },
      include: { _count: { select: { copies: true } } },
    }),
    prisma.book.count({ where }),
  ]);

  return { items, total, page, limit };
}

export async function getBook(id: string) {
  const book = await prisma.book.findUnique({
    where: { id },
    include: { copies: true },
  });
  if (!book) throw new NotFoundError("Book not found");

  const availableCopies = book.copies.filter((c) => c.status === "AVAILABLE").length;
  return { ...book, availableCopies, totalCopies: book.copies.length };
}

export async function createBook(input: CreateBookInput) {
  const existing = await prisma.book.findUnique({ where: { isbn: input.isbn } });
  if (existing) throw new ConflictError("A book with this ISBN already exists");
  return prisma.book.create({ data: input });
}

export async function updateBook(id: string, input: UpdateBookInput) {
  await getBook(id);
  return prisma.book.update({ where: { id }, data: input });
}

export async function deleteBook(id: string) {
  const book = await prisma.book.findUnique({ where: { id }, include: { _count: { select: { copies: true } } } });
  if (!book) throw new NotFoundError("Book not found");
  if (book._count.copies > 0) {
    throw new ConflictError("Cannot delete a book that still has copies");
  }
  await prisma.book.delete({ where: { id } });
}
