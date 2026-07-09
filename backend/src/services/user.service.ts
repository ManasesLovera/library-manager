import { prisma } from "../infrastructure/database/prisma";
import { NotFoundError } from "../errors/AppError";

export async function listUsers(page: number, limit: number) {
  const [items, total] = await Promise.all([
    prisma.user.findMany({
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    }),
    prisma.user.count(),
  ]);
  return { items, total, page, limit };
}

export async function getUser(id: string) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, role: true, createdAt: true },
  });
  if (!user) throw new NotFoundError("User not found");
  return user;
}
