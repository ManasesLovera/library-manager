import { Request, Response } from "express";
import * as copyService from "../services/copy.service";

export async function list(req: Request, res: Response) {
  const copies = await copyService.listCopiesForBook(req.params.bookId);
  res.status(200).json({ items: copies });
}

export async function create(req: Request, res: Response) {
  const copy = await copyService.addCopy(req.params.bookId);
  res.status(201).json(copy);
}

export async function update(req: Request, res: Response) {
  const copy = await copyService.updateCopy(req.params.id, req.body);
  res.status(200).json(copy);
}

export async function remove(req: Request, res: Response) {
  await copyService.deleteCopy(req.params.id);
  res.status(204).send();
}
