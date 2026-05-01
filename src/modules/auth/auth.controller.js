import { Router } from "express";
import * as authService from "./auth.service.js";
import { asyncHandler } from "../../utils/errorHandling/asyncHandler.js";

const router = Router();

router.post("/register", asyncHandler(authService.register));
router.post("/activateAccount", asyncHandler(authService.activateAccount));
router.post("/login", asyncHandler(authService.login));
router.post("/forgotPassword", asyncHandler(authService.forgotPassword));
router.post("/resetPassword", asyncHandler(authService.resetPassword));
router.post("/newAccessToken",asyncHandler(authService.newAccessToken))

export default router;
