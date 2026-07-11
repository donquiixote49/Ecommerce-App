import { connectDB } from "./DB/connection.js";
import globalErrorHandler from "./utils/errorHandling/errorHandler.js";
import invalidApi from "./utils/errorHandling/invalidApi.js";
import authRouter from "./modules/auth/auth.controller.js";
import userRouter from "./modules/user/user.controller.js";
import brandRouter from "./modules/brand/brand.controller.js";
import productRouter from "./modules/product/product.controller.js";
import categoryRouter from "./modules/category/category.controller.js";
import cartRouter from "./modules/cart/cart.controller.js";
import couponRouter from "./modules/coupon/coupon.controller.js";
import adminRouter from "./modules/admin/admin.controller.js";
import orderService from "./modules/order/order.controller.js";
import cors from "cors";

export const bootStrap = async (app, express) => {
  app.use(express.json());
  await connectDB();
  app.use(cors());
  app.app.get("/", (req, res) => {
    res.json({
      message:
        "Welcome to the E-commerce APIS running on nodejs, express and mongodb",
    });
  });
  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/user", userRouter);
  app.use("/api/v1/category", categoryRouter);
  app.use("/api/v1/brand", brandRouter);
  app.use("/api/v1/product", productRouter);
  app.use("/api/v1/cart", cartRouter);
  app.use("/api/v1/coupon", couponRouter);
  app.use("/api/v1/admin", adminRouter);
  app.use("/api/v1/order", orderService);
  app.all("/*splat", invalidApi);
  app.use(globalErrorHandler);
};
