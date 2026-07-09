import { prisma } from "../infrastructure/database/prisma";
import { ConflictError, ForbiddenError, NotFoundError } from "../errors/AppError";

const RESERVATION_EXPIRY_DAYS = 3;

export async function listReservations(
  actor: { id: string; role: "READER" | "LIBRARIAN" },
  page: number,
  limit: number
) {
  const where = actor.role === "LIBRARIAN" ? {} : { userId: actor.id };

  const [items, total] = await Promise.all([
    prisma.reservation.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
      include: { book: true },
    }),
    prisma.reservation.count({ where }),
  ]);

  return { items, total, page, limit };
}

export async function createReservation(bookId: string, userId: string) {
  const book = await prisma.book.findUnique({ where: { id: bookId } });
  if (!book) throw new NotFoundError("Book not found");

  const existing = await prisma.reservation.findFirst({
    where: { bookId, userId, status: "PENDING" },
  });
  if (existing) throw new ConflictError("You already have a pending reservation for this book");

  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + RESERVATION_EXPIRY_DAYS);

  return prisma.reservation.create({ data: { bookId, userId, expiresAt } });
}

export async function cancelReservation(id: string, actor: { id: string; role: "READER" | "LIBRARIAN" }) {
  const reservation = await prisma.reservation.findUnique({ where: { id } });
  if (!reservation) throw new NotFoundError("Reservation not found");

  if (actor.role !== "LIBRARIAN" && reservation.userId !== actor.id) {
    throw new ForbiddenError("You can only cancel your own reservations");
  }

  if (reservation.status !== "PENDING") {
    throw new ConflictError("Only pending reservations can be cancelled");
  }

  return prisma.reservation.update({ where: { id }, data: { status: "CANCELLED" } });
}
