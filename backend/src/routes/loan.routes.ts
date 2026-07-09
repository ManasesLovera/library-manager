import { Router } from "express";
import * as loanController from "../controllers/loan.controller";
import { authenticate } from "../middlewares/authenticate";
import { authorize } from "../middlewares/authorize";
import { validate } from "../middlewares/validate";
import { idParamSchema, paginationQuerySchema } from "../validators/common.schema";
import { createLoanSchema } from "../validators/loan.schema";
import { asyncHandler } from "../utils/asyncHandler";

export const loanRouter = Router();

loanRouter.use(authenticate);

loanRouter.get("/", validate({ query: paginationQuerySchema }), asyncHandler(loanController.list));
loanRouter.post(
  "/",
  authorize("LIBRARIAN"),
  validate({ body: createLoanSchema }),
  asyncHandler(loanController.create)
);
loanRouter.patch(
  "/:id/return",
  authorize("LIBRARIAN"),
  validate({ params: idParamSchema }),
  asyncHandler(loanController.returnLoan)
);
