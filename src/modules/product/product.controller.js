import { Router } from "express";
import * as productService from "./product.service.js";
import { asyncHandler } from "../../utils/errorHandling/asyncHandler.js";
import isAuthorized from "../../middlewares/authorization.middleware.js";
import isAuthenticated from "../../middlewares/auth.middleware.js";
import { roles } from "../../DB/models/user.model.js";
import { uploadCloud } from "../../utils/fileUploading/mutlerCloud.js";

const router = Router();

router.post(
  "/createProduct",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.admin),
  uploadCloud().array("images", 5),
  asyncHandler(productService.createProduct),
);

router.patch(
  "/updateProduct/:productId",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.admin),
  uploadCloud().array("images", 5),
  asyncHandler(productService.updateProduct),
);
router.delete(
  "/deleteProduct/:productId",
  asyncHandler(isAuthenticated),
  isAuthorized(roles.admin),
  asyncHandler(productService.deleteProduct),
);

router.get("/getAllProducts", asyncHandler(productService.getAllProducts));

router.get("/getProductById/:id", asyncHandler(productService.getProductById));

router.get(
  "/getProductsByCategory/:categoryId",
  asyncHandler(productService.getProductsByCategory),
);

router.get(
  "/getProductsByBrand/:brandId",
  asyncHandler(productService.getProductsByBrand),
);




export default router;
