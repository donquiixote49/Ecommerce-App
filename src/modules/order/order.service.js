import mongoose from "mongoose";
import orderModel, {
  orderStatus,
  paymentMethods,
  paymentStatus,
} from "../../DB/models/order.model.js";
import cartModel from "../../DB/models/cart.model.js";
import productModel from "../../DB/models/product.model.js";
import {
  calcDiscountAmount,
  calcShipping,
  roundMoney,
  validateCoupon,
} from "../../utils/helpers/helpers.js";
import couponModel from "../../DB/models/coupon.model.js";
import shippingModel from "../../DB/models/shipping.model.js";
import { roles } from "../../DB/models/user.model.js";

export const createOrder = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const userId = req.user._id || req.user.id;
    const {
      shippingAddress,
      paymentMethod = paymentMethods.cash,
      couponCode,
    } = req.body;

    if (
      !shippingAddress?.address ||
      !shippingAddress?.city ||
      !shippingAddress?.phone
    ) {
      throw new Error("shipping address , city and phone are required", {
        cause: 400,
      });
    }

    if (!Object.values(paymentMethods).includes(paymentMethod)) {
      throw new Error("invalid payment method", { cause: 400 });
    }

    const cart = await cartModel.findOne({ userId }).session(session);

    if (!cart || cart.items.length === 0) {
      throw new Error("cart is empty", { cause: 400 });
    }

    let orderItems = [];
    let subTotal = 0;

    for (const item of cart.items) {
      const product = await productModel
        .findById(item.productId)
        .session(session);

      if (!product) throw new Error(`product is not found`, { cause: 404 });

      if (item.quantity <= 0) {
        throw new Error("Invalid quantity", { cause: 400 });
      }

      if (product.stock < item.quantity) {
        throw new Error(`product ${product.name} is out of stock`, {
          cause: 400,
        });
      }

      orderItems.push({
        productId: product._id,
        name: product.name,
        quantity: item.quantity,
        price: product.price,
      });

      subTotal += product.price * item.quantity;
    }
    subTotal = roundMoney(subTotal);

    let couponData = {};
    let discount = 0;

    if (couponCode) {
      const coupon = await couponModel
        .findOne({ code: couponCode.toUpperCase().trim(), isActive: true })
        .session(session);

      validateCoupon({ coupon, itemsPrice: subTotal });

      discount = calcDiscountAmount({ coupon, itemsPrice: subTotal });

      couponData = {
        couponId: coupon._id,
        code: coupon.code,
        discountType: coupon.discountType,
        discountAmount: discount,
      };

      const couponResult = await couponModel.updateOne(
        {
          _id: coupon._id,
          isActive: true,
          ...(coupon.usageLimit
            ? { usedCount: { $lt: coupon.usageLimit } }
            : {}),
        },
        { $inc: { usedCount: 1 } },
        { session },
      );

      if (couponResult.modifiedCount !== 1) {
        throw new Error("coupon usage limit reached", { cause: 400 });
      }
    }

    const shippingSettings = await shippingModel.findOne().session(session);
    if (!shippingSettings)
      throw new Error("shipping settings not found", { cause: 404 });

    const priceAfterDiscount = roundMoney(subTotal - discount);

    const shippingPrice = calcShipping({
      price: priceAfterDiscount,
      settings: shippingSettings,
    });

    const taxRate = shippingSettings?.taxRate || 0.14;
    const taxPrice = roundMoney(priceAfterDiscount * taxRate);

    const totalPrice = roundMoney(
      priceAfterDiscount + shippingPrice + taxPrice,
    );

    for (const item of orderItems) {
      const stockResult = await productModel.updateOne(
        {
          _id: item.productId,
          stock: { $gte: item.quantity },
        },
        {
          $inc: { stock: -item.quantity },
        },
        { session },
      );
      if (stockResult.modifiedCount !== 1) {
        throw new Error(`${item.name} does not have enough stock`, {
          cause: 400,
        });
      }
    }

    const [order] = await orderModel.create(
      [
        {
          userId,
          items: orderItems,
          shippingAddress,
          paymentMethod,
          coupon: couponData,
          subTotal,
          discount,
          priceAfterDiscount,
          shippingPrice,
          taxPrice,
          totalPrice,
        },
      ],
      { session },
    );

    cart.items = [];
    cart.totalPrice = 0;
    await cart.save({ session });
    await session.commitTransaction();
    return res
      .status(201)
      .json({ success: true, message: "Order created successfully", order });
  } catch (error) {
    await session.abortTransaction();

    return next(error);
  } finally {
    session.endSession();
  }
};

export const getMyOrders = async (req, res, next) => {
  let { page = 1, limit = 10 } = req.query;

  const userId = req.user._id || req.user.id;

  page = Number(page);
  limit = Number(limit);

  if (isNaN(page) || page <= 0) page = 1;
  if (isNaN(limit) || limit <= 0) limit = 10;

  const skip = (page - 1) * limit;
  const [orders, totalOrders] = await Promise.all([
    orderModel.find({ userId }).sort({ createdAt: -1 }).skip(skip).limit(limit),
    orderModel.countDocuments({ userId }),
  ]);

  const totalPages = Math.ceil(totalOrders / limit);

  const message =
    orders.length === 0
      ? "you do not have any orders yet"
      : "orders retrieved successfully";

  return res.status(200).json({
    success: true,
    message,
    orders,
    totalOrders,
    totalPages,
    currentPage: page,
  });
};

export const getOrderById = async (req, res, next) => {
  const { orderId } = req.params;

  const filter =
    req.user.role === roles.admin
      ? { _id: orderId }
      : { _id: orderId, userId: req.user._id };

  const order = await orderModel
    .findOne(filter)
    .populate("userId", "firstName lastName email")
    .populate("items.productId", "name price productImages");

  if (!order) {
    return next(new Error("order not found", { cause: 404 }));
  }

  res
    .status(200)
    .json({ success: true, message: "order found successfully", order });
};

export const cancelOrder = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { orderId } = req.params;

    if (!mongoose.isValidObjectId(orderId)) {
      throw new Error("invalid order id", { cause: 400 });
    }

    const filter =
      req.user.role === roles.admin
        ? { _id: orderId }
        : { _id: orderId, userId: req.user._id };

    const order = await orderModel.findOne(filter).session(session);

    if (!order) {
      throw new Error("order is not found", { cause: 404 });
    }

    if (order.orderStatus === orderStatus.cancelled) {
      throw new Error("order is already cancelled", { cause: 400 });
    }

    if (
      ![orderStatus.pending, orderStatus.confirmed].includes(order.orderStatus)
    ) {
      throw new Error("order cannot be cancelled now", { cause: 400 });
    }

    for (const item of order.items) {
      const product = await productModel.findByIdAndUpdate(
        item.productId,
        { $inc: { stock: item.quantity } },
        { session },
      );

      if (!product) {
        throw new Error(`${item.name} product is not found`, { cause: 404 });
      }
    }

    if (order.coupon?.couponId) {
      await couponModel.updateOne(
        {
          _id: order.coupon.couponId,
          usedCount: { $gt: 0 },
        },
        {
          $inc: { usedCount: -1 },
        },
        { session },
      );
    }

    order.orderStatus = orderStatus.cancelled;

    if (order.paymentStatus === paymentStatus.paid) {
      order.paymentStatus = paymentStatus.refunded;
    }

    await order.save({ session });

    await session.commitTransaction();

    return res.status(200).json({
      success: true,
      message: "order cancelled successfully",
      order,
    });
  } catch (error) {
    await session.abortTransaction();
    return next(error);
  } finally {
    session.endSession();
  }
};

export const getAllOrders = async (req, res, next) => {
  let { page = 1, limit = 10, status, payment } = req.query;

  page = Number(page);
  limit = Number(limit);
  const skip = (page - 1) * limit;
  const filter = {};

  if (page <= 0 || isNaN(page)) page = 1;
  if (limit <= 0 || isNaN(limit)) limit = 10;

  if (status) {
    if (!Object.values(orderStatus).includes(status)) {
      return next(new Error("invalid order status", { cause: 400 }));
    }
    filter.orderStatus = status;
  }

  if (payment) {
    if (!Object.values(paymentStatus).includes(payment)) {
      return next(new Error("invalid payment status", { cause: 400 }));
    }
    filter.paymentStatus = payment;
  }

  const [orders, totalOrders] = await Promise.all([
    orderModel.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
    orderModel.countDocuments(filter),
  ]);

  const totalPages = Math.ceil(totalOrders / limit);

  const message =
    orders.length === 0 ? "no orders found" : "orders retrieved successfully";

  return res.status(200).json({
    success: true,
    message,
    orders,
    totalOrders,
    totalPages,
    currentPage: page,
  });
};

export const updateOrderStatus = async (req, res, next) => {
  const { orderId } = req.params;
  const { orderStatus: newStatus, paymentStatus: newPaymentStatus } = req.body;

  if (!newStatus && !newPaymentStatus) {
    return next(
      new Error("orderStatus or paymentStatus is required", { cause: 400 }),
    );
  }

  if (newStatus && !Object.values(orderStatus).includes(newStatus)) {
    return next(new Error("invalid order status", { cause: 400 }));
  }

  if (newStatus === orderStatus.cancelled) {
    return next(
      new Error("you cannot update order status to cancelled", { cause: 400 }),
    );
  }

  if (
    newPaymentStatus &&
    !Object.values(paymentStatus).includes(newPaymentStatus)
  ) {
    return next(new Error("invalid payment status", { cause: 400 }));
  }

  const order = await orderModel.findById(orderId);
  if (!order) {
    return next(new Error("order not found", { cause: 404 }));
  }

  if (order.orderStatus === orderStatus.cancelled) {
    return next(new Error("cancelled order cannot be updated", { cause: 400 }));
  }

  if (newStatus) order.orderStatus = newStatus;
  if (newPaymentStatus) order.paymentStatus = newPaymentStatus;
  
  

  await order.save();

  return res
    .status(200)
    .json({ success: true, message: "order is updated successfully", order });
};
