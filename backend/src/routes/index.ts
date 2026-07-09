import { Router } from "express";
import { authRouter } from "./auth.routes";
import { userRouter } from "./user.routes";
import { bookRouter } from "./book.routes";
import { copyRouter } from "./copy.routes";
import { loanRouter } from "./loan.routes";
import { reservationRouter } from "./reservation.routes";
import { healthRouter } from "./health.routes";

export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/auth", authRouter);
apiRouter.use("/users", userRouter);
apiRouter.use("/books", bookRouter);
apiRouter.use("/copies", copyRouter);
apiRouter.use("/loans", loanRouter);
apiRouter.use("/reservations", reservationRouter);
