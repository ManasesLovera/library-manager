import { Router } from "express";
import * as bookController from "../controllers/book.controller";
import * as copyController from "../controllers/copy.controller";
import { authenticate } from "../middlewares/authenticate";
import { authorize } from "../middlewares/authorize";
import { validate } from "../middlewares/validate";
import { bookIdParamSchema, idParamSchema } from "../validators/common.schema";
import { createBookSchema, listBooksQuerySchema, updateBookSchema } from "../validators/book.schema";
import { asyncHandler } from "../utils/asyncHandler";

export const bookRouter = Router();

bookRouter.use(authenticate);

bookRouter.get("/", validate({ query: listBooksQuerySchema }), asyncHandler(bookController.list));
bookRouter.get("/:id", validate({ params: idParamSchema }), asyncHandler(bookController.getOne));
bookRouter.post(
  "/",
  authorize("LIBRARIAN"),
  validate({ body: createBookSchema }),
  asyncHandler(bookController.create)
);
bookRouter.patch(
  "/:id",
  authorize("LIBRARIAN"),
  validate({ params: idParamSchema, body: updateBookSchema }),
  asyncHandler(bookController.update)
);
bookRouter.delete(
  "/:id",
  authorize("LIBRARIAN"),
  validate({ params: idParamSchema }),
  asyncHandler(bookController.remove)
);

bookRouter.get(
  "/:bookId/copies",
  validate({ params: bookIdParamSchema }),
  asyncHandler(copyController.list)
);
bookRouter.post(
  "/:bookId/copies",
  authorize("LIBRARIAN"),
  validate({ params: bookIdParamSchema }),
  asyncHandler(copyController.create)
);
