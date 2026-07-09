import { Request, Response } from "express";
import * as reservationService from "../services/reservation.service";

export async function list(req: Request, res: Response) {
  const { page, limit } = req.query as unknown as { page: number; limit: number };
  const result = await reservationService.listReservations(
    { id: req.user!.sub, role: req.user!.role },
    page,
    limit
  );
  res.status(200).json(result);
}

export async function create(req: Request, res: Response) {
  const reservation = await reservationService.createReservation(req.body.bookId, req.user!.sub);
  res.status(201).json(reservation);
}

export async function cancel(req: Request, res: Response) {
  const reservation = await reservationService.cancelReservation(req.params.id, {
    id: req.user!.sub,
    role: req.user!.role,
  });
  res.status(200).json(reservation);
}
