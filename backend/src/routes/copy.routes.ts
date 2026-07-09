import { Router } from "express";
import * as copyController from "../controllers/copy.controller";
import { authenticate } from "../middlewares/authenticate";
import { authorize } from "../middlewares/authorize";
import { validate } from "../middlewares/validate";
import { idParamSchema } from "../validators/common.schema";
import { updateCopySchema } from "../validators/copy.schema";
import { asyncHandler } from "../utils/asyncHandler";

export const copyRouter = Router();

copyRouter.use(authenticate, authorize("LIBRARIAN"));

copyRouter.patch(
  "/:id",
  validate({ params: idParamSchema, body: updateCopySchema }),
  asyncHandler(copyController.update)
);
copyRouter.delete("/:id", validate({ params: idParamSchema }), asyncHandler(copyController.remove));
