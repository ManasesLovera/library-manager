import { Request, Response } from "express";
import { ForbiddenError } from "../errors/AppError";
import * as userService from "../services/user.service";

export async function list(req: Request, res: Response) {
  const { page, limit } = req.query as unknown as { page: number; limit: number };
  const result = await userService.listUsers(page, limit);
  res.status(200).json(result);
}

export async function getOne(req: Request, res: Response) {
  const { id } = req.params;
  if (req.user!.role !== "LIBRARIAN" && req.user!.sub !== id) {
    throw new ForbiddenError("You can only view your own profile");
  }
  const user = await userService.getUser(id);
  res.status(200).json(user);
}
