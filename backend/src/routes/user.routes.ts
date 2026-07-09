import { Router } from "express";
import * as userController from "../controllers/user.controller";
import { authenticate } from "../middlewares/authenticate";
import { authorize } from "../middlewares/authorize";
import { validate } from "../middlewares/validate";
import { idParamSchema, paginationQuerySchema } from "../validators/common.schema";
import { asyncHandler } from "../utils/asyncHandler";

export const userRouter = Router();

userRouter.use(authenticate);

userRouter.get(
  "/",
  authorize("LIBRARIAN"),
  validate({ query: paginationQuerySchema }),
  asyncHandler(userController.list)
);
userRouter.get("/:id", validate({ params: idParamSchema }), asyncHandler(userController.getOne));
