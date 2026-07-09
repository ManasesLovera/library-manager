import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { authenticate } from "../middlewares/authenticate";
import { validate } from "../middlewares/validate";
import { loginSchema, registerSchema } from "../validators/auth.schema";
import { asyncHandler } from "../utils/asyncHandler";

export const authRouter = Router();

authRouter.post("/register", validate({ body: registerSchema }), asyncHandler(authController.register));
authRouter.post("/login", validate({ body: loginSchema }), asyncHandler(authController.login));
authRouter.get("/me", authenticate, asyncHandler(authController.me));
