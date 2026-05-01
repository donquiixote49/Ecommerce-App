import { Router } from "express";
import * as cartService from "./cart.service.js";
import { asyncHandler } from "../../utils/errorHandling/asyncHandler.js";
import isAuthenticated from "../../middlewares/auth.middleware.js";
import isAuthorized from "../../middlewares/authorization.middleware.js";
import { roles } from "../../DB/models/user.model.js";

const router = Router();

router.post(
  "/addToCart",
  asyncHandler(isAuthenticated()),
  isAuthorized(roles.user),
  asyncHandler(cartService.addToCart),
);

export default router;
