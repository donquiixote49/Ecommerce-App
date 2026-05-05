import { Router } from "express";
import * as adminService from "./admin.service.js";
import { asyncHandler } from "../../utils/errorHandling/asyncHandler.js";
import isAuthenticated from "../../middlewares/auth.middleware.js";
import isAuthorized from "../../middlewares/authorization.middleware.js";
import { roles } from "../../DB/models/user.model.js";

const router = Router();

router.patch(
  "/updateSettings",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.admin),
  asyncHandler(adminService.updateSettings),
);

export default router;
