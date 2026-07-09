import { prisma } from "../infrastructure/database/prisma";
import { hashPassword, comparePassword } from "../infrastructure/auth/password";
import { signToken } from "../infrastructure/auth/jwt";
import { ConflictError, NotFoundError, UnauthorizedError } from "../errors/AppError";
import { LoginInput, RegisterInput } from "../validators/auth.schema";

export async function register(input: RegisterInput) {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) throw new ConflictError("Email already in use");

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: { name: input.name, email: input.email, passwordHash, role: "READER" },
  });

  const token = signToken({ sub: user.id, role: user.role as "READER" | "LIBRARIAN" });
  return { token, user: toPublicUser(user) };
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  if (!user) throw new UnauthorizedError("Invalid email or password");

  const valid = await comparePassword(input.password, user.passwordHash);
  if (!valid) throw new UnauthorizedError("Invalid email or password");

  const token = signToken({ sub: user.id, role: user.role as "READER" | "LIBRARIAN" });
  return { token, user: toPublicUser(user) };
}

export async function getById(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new NotFoundError("User not found");
  return toPublicUser(user);
}

function toPublicUser(user: { id: string; name: string; email: string; role: string }) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}
