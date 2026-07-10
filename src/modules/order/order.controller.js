import { Router } from "express";
import * as orderService from "./order.service.js";
import { asyncHandler } from "../../utils/errorHandling/asyncHandler.js";
import isAuthenticated from "../../middlewares/auth.middleware.js";
import isAuthorized from "../../middlewares/authorization.middleware.js";
import { roles } from "../../DB/models/user.model.js";

const router = Router();

router.post(
  "/createOrder",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.user),
  asyncHandler(orderService.createOrder),
);

router.get(
  "/getOrders",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.user),
  asyncHandler(orderService.getMyOrders),
);

router.get(
  "/getOrder/:orderId",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.user, roles.admin),
  asyncHandler(orderService.getOrderById),
);

router.patch(
  "/cancelOrder/:orderId",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.user, roles.admin),
  asyncHandler(orderService.cancelOrder),
);

router.get(
  "/getAllOrders",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.admin),
  asyncHandler(orderService.getAllOrders),
);

router.patch(
  "/updateOrderStatus/:orderId",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.admin),
  asyncHandler(orderService.updateOrderStatus),
);

export default router;
