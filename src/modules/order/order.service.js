import mongoose from "mongoose";
import { paymentMethods } from "../../DB/models/order.model";
import cartModel from "../../DB/models/cart.model";

export const createOrder = async (req, res, next) => {
  const session = await mongoose.startSession();

  let createOrder;

  try {
    await session.withTransaction(async () => {
      const {
        shippingAddress,
        paymentMethod = paymentMethods.cash,
        couponCode,
      } = req.body;

      if (!shippingAddress)
        return next(new Error("shipping address is required", { cause: 400 }));
      if (Object.values(paymentMethods).includes(paymentMethod))
        return next(new Error("invalid payment method", { cause: 400 }));

      const cart = await cartModel.findOne({ userId: req.user._id });
      if (!cart || cart.items.length === 0) {
        return next(new Error("cart is empty", { cause: 400 }));
      }
      
    });
  } catch (error) {
    next(new Error(error, { cause: 400 }));
  } finally {
  }
};
