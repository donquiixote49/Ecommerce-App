import { Router } from "express";
import * as categoryService from "./category.service.js";
import { asyncHandler } from "../../utils/errorHandling/asyncHandler.js";
import isAuthenticated from "../../middlewares/auth.middleware.js";
import isAuthorized from "../../middlewares/authorization.middleware.js";
import { roles } from "../../DB/models/user.model.js";
import { uploadCloud } from "../../utils/fileUploading/mutlerCloud.js";

const router = Router();

router.post(
  "/createCategory",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.admin),
  uploadCloud().single("logo"),
  asyncHandler(categoryService.createCategory),
);

router.patch(
  "/updateCategory/:id",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.admin),
  uploadCloud().single("logo"),
  asyncHandler(categoryService.updateCategory),
);

router.delete(
  "/deleteCategory/:id",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.admin),
  asyncHandler(categoryService.deleteCategory),
);

router.get("/getAllCategories", asyncHandler(categoryService.getAllCategories));

router.get(
  "/getCategoryById/:id",
  asyncHandler(categoryService.getCategoryById),
);

export default router;
