import { Router } from "express";
import * as cartService from "./cart.service.js";
import { asyncHandler } from "../../utils/errorHandling/asyncHandler.js";
import isAuthenticated from "../../middlewares/auth.middleware.js";
import isAuthorized from "../../middlewares/authorization.middleware.js";
import { roles } from "../../DB/models/user.model.js";

const router = Router();

router.post(
  "/addToCart",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.user),
  asyncHandler(cartService.addToCart),
);

router.patch(
  "/updateCart/:productId",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.user),
  asyncHandler(cartService.updateCart),
);

router.delete(
  "/removeFromCart/:productId",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.user),
  asyncHandler(cartService.removeFromCart),
);

router.delete(
  "/clearCart",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.user),
  asyncHandler(cartService.clearCart),
);

router.get(
  "/getCart",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.user),
  asyncHandler(cartService.getCart),
);

export default router;
