
import { Router } from "express";
import isAuthenticated from "../../middlewares/auth.middleware.js";
import isAuthorized from "../../middlewares/authorization.middleware.js";
import { asyncHandler } from "../../utils/errorHandling/asyncHandler.js";
import * as userService from "./user.service.js";

const router = Router();

router.post(
  "/updatePassword",
  asyncHandler(isAuthenticated),
  isAuthorized("user"),
  asyncHandler(userService.updatePassword)
);


router.get(
  "/getLoggedInUser",
  asyncHandler(isAuthenticated),
  asyncHandler(userService.getLoggedInUser)
  
)





export default router;
