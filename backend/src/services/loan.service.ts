import { prisma } from "../infrastructure/database/prisma";
import { env } from "../config/env";
import { ConflictError, NotFoundError } from "../errors/AppError";

export async function listLoans(
  actor: { id: string; role: "READER" | "LIBRARIAN" },
  page: number,
  limit: number
) {
  const where = actor.role === "LIBRARIAN" ? {} : { userId: actor.id };

  const [items, total] = await Promise.all([
    prisma.loan.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: { copy: { include: { book: true } } },
    }),
    prisma.loan.count({ where }),
  ]);

  return { items, total, page, limit };
}

export async function createLoan(copyId: string, userId: string) {
  const [copy, user] = await Promise.all([
    prisma.copy.findUnique({ where: { id: copyId } }),
    prisma.user.findUnique({ where: { id: userId } }),
  ]);

  if (!copy) throw new NotFoundError("Copy not found");
  if (!user) throw new NotFoundError("User not found");
  if (user.role !== "READER") throw new ConflictError("Loans can only be created for readers");
  if (copy.status !== "AVAILABLE") throw new ConflictError("Copy is not available for loan");

  const dueAt = new Date();
  dueAt.setDate(dueAt.getDate() + env.loanPeriodDays);

  const [loan] = await prisma.$transaction([
    prisma.loan.create({ data: { copyId, userId, dueAt } }),
    prisma.copy.update({ where: { id: copyId }, data: { status: "LOANED" } }),
  ]);

  return loan;
}

export async function returnLoan(id: string) {
  const loan = await prisma.loan.findUnique({ where: { id } });
  if (!loan) throw new NotFoundError("Loan not found");
  if (loan.returnedAt) throw new ConflictError("Loan has already been returned");

  const [updatedLoan] = await prisma.$transaction([
    prisma.loan.update({ where: { id }, data: { returnedAt: new Date() } }),
    prisma.copy.update({ where: { id: loan.copyId }, data: { status: "AVAILABLE" } }),
  ]);

  return updatedLoan;
}
