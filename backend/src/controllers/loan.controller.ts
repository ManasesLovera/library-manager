import { Request, Response } from "express";
import * as loanService from "../services/loan.service";

export async function list(req: Request, res: Response) {
  const { page, limit } = req.query as unknown as { page: number; limit: number };
  const result = await loanService.listLoans(
    { id: req.user!.sub, role: req.user!.role },
    page,
    limit
  );
  res.status(200).json(result);
}

export async function create(req: Request, res: Response) {
  const loan = await loanService.createLoan(req.body.copyId, req.body.userId);
  res.status(201).json(loan);
}

export async function returnLoan(req: Request, res: Response) {
  const loan = await loanService.returnLoan(req.params.id);
  res.status(200).json(loan);
}
