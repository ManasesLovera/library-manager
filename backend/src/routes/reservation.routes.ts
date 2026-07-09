import { Router } from "express";
import * as reservationController from "../controllers/reservation.controller";
import { authenticate } from "../middlewares/authenticate";
import { authorize } from "../middlewares/authorize";
import { validate } from "../middlewares/validate";
import { idParamSchema, paginationQuerySchema } from "../validators/common.schema";
import { createReservationSchema } from "../validators/reservation.schema";
import { asyncHandler } from "../utils/asyncHandler";

export const reservationRouter = Router();

reservationRouter.use(authenticate);

reservationRouter.get(
  "/",
  validate({ query: paginationQuerySchema }),
  asyncHandler(reservationController.list)
);
reservationRouter.post(
  "/",
  authorize("READER"),
  validate({ body: createReservationSchema }),
  asyncHandler(reservationController.create)
);
reservationRouter.delete(
  "/:id",
  validate({ params: idParamSchema }),
  asyncHandler(reservationController.cancel)
);
