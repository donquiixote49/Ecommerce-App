import { Router } from "express";
import * as brandService from "./brand.service.js";
import { asyncHandler } from "../../utils/errorHandling/asyncHandler.js";
import isAuthenticated from "../../middlewares/auth.middleware.js";
import isAuthorized from "../../middlewares/authorization.middleware.js";
import { roles } from "../../DB/models/user.model.js";
import { uploadCloud } from "../../utils/fileUploading/mutlerCloud.js";
const router = Router();

router.post(
  "/createBrand",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.admin),
  uploadCloud().single("logo"),
  asyncHandler(brandService.createBrand),
);

router.patch(
  "/updateBrand/:id",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.admin),
  uploadCloud().single("logo"),
  asyncHandler(brandService.updateBrand),
);

router.delete(
  "/deleteBrand/:id",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.admin),
  asyncHandler(brandService.deleteBrand),
);

router.get("/getAllBrands", asyncHandler(brandService.getAllBrands));

router.get("/getBrandById/:id", asyncHandler(brandService.getBrandById));

export default router;
