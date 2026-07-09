import { prisma } from "../infrastructure/database/prisma";
import { ConflictError, NotFoundError } from "../errors/AppError";
import { UpdateCopyInput } from "../validators/copy.schema";

export async function listCopiesForBook(bookId: string) {
  const book = await prisma.book.findUnique({ where: { id: bookId } });
  if (!book) throw new NotFoundError("Book not found");
  return prisma.copy.findMany({ where: { bookId }, orderBy: { createdAt: "asc" } });
}

export async function addCopy(bookId: string) {
  const book = await prisma.book.findUnique({ where: { id: bookId } });
  if (!book) throw new NotFoundError("Book not found");
  return prisma.copy.create({ data: { bookId } });
}

export async function updateCopy(id: string, input: UpdateCopyInput) {
  const copy = await prisma.copy.findUnique({ where: { id }, include: { loans: true } });
  if (!copy) throw new NotFoundError("Copy not found");

  const hasActiveLoan = copy.loans.some((l) => l.returnedAt === null);
  if (input.status !== "LOANED" && hasActiveLoan) {
    throw new ConflictError("Cannot change status of a copy with an active loan; return it first");
  }

  return prisma.copy.update({ where: { id }, data: { status: input.status } });
}

export async function deleteCopy(id: string) {
  const copy = await prisma.copy.findUnique({ where: { id }, include: { loans: true } });
  if (!copy) throw new NotFoundError("Copy not found");

  const hasActiveLoan = copy.loans.some((l) => l.returnedAt === null);
  if (hasActiveLoan) throw new ConflictError("Cannot delete a copy with an active loan");

  await prisma.copy.delete({ where: { id } });
}
