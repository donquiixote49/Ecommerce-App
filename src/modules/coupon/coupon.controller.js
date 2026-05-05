import { Router } from "express";
import * as couponService from "./coupon.service.js";
import { asyncHandler } from "../../utils/errorHandling/asyncHandler.js";
import isAuthenticated from "../../middlewares/auth.middleware.js";
import isAuthorized from "../../middlewares/authorization.middleware.js";
import { roles } from "../../DB/models/user.model.js";

const router = Router();

router.post(
  "/createCoupon",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.admin),
  asyncHandler(couponService.createCoupon),
);

router.patch(
  "/updateCoupon/:couponId",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.admin),
  asyncHandler(couponService.updateCoupon),
);

router.post(
  "/validateCoupon",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.user),
  asyncHandler(couponService.validateCouponForCart),
);

export default router;
