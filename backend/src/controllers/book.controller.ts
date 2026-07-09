import { Request, Response } from "express";
import * as bookService from "../services/book.service";

export async function list(req: Request, res: Response) {
  const { page, limit, search } = req.query as unknown as { page: number; limit: number; search?: string };
  const result = await bookService.listBooks(page, limit, search);
  res.status(200).json(result);
}

export async function getOne(req: Request, res: Response) {
  const book = await bookService.getBook(req.params.id);
  res.status(200).json(book);
}

export async function create(req: Request, res: Response) {
  const book = await bookService.createBook(req.body);
  res.status(201).json(book);
}

export async function update(req: Request, res: Response) {
  const book = await bookService.updateBook(req.params.id, req.body);
  res.status(200).json(book);
}

export async function remove(req: Request, res: Response) {
  await bookService.deleteBook(req.params.id);
  res.status(204).send();
}
