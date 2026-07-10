import { model, Schema, Types } from "mongoose";
import { discountTypes } from "./coupon.model.js";

export const orderStatus = {
  pending: "pending",
  confirmed: "confirmed",
  processing: "processing",
  shipped: "shipped",
  delivered: "delivered",
  cancelled: "cancelled",
};

export const paymentStatus = {
  unpaid: "unpaid",
  paid: "paid",
  failed: "failed",
  refunded: "refunded",
};

export const paymentMethods = {
  cash: "cash",
  card: "card",
};

const orderSchema = new Schema(
  {
    userId: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    items: [
      {
        productId: {
          type: Types.ObjectId,
          ref: "Product",
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
          min: [1, "quantity must be at least 1"],
        },
        price: {
          type: Number,
          required: true,
        },
      },
    ],
    shippingAddress: {
      address: { type: String, required: true },
      city: { type: String, required: true },
      phone: { type: String, required: true },
    },
    paymentMethod: {
      type: String,
      enum: Object.values(paymentMethods),
      default: paymentMethods.cash,
    },
    paymentStatus: {
      type: String,
      enum: Object.values(paymentStatus),
      default: paymentStatus.unpaid,
    },
    orderStatus: {
      type: String,
      enum: Object.values(orderStatus),
      default: orderStatus.pending,
    },
    coupon: {
      couponId: { type: Types.ObjectId, ref: "Coupon" },
      code: String,
      discountAmount: { type: Number, default: 0 },
      discountType: {
        type: String,
        enum: Object.values(discountTypes),
        default: discountTypes.fixed,
      },
    },
    subTotal: {
      type: Number,
      required: true,
    },
    discount: {
      type: Number,
      default: 0,
    },
    priceAfterDiscount: {
      type: Number,
    },
    shippingPrice: {
      type: Number,
      required: true,
    },
    taxPrice: {
      type: Number,
      required: true,
    },
    totalPrice: {
      type: Number,
      required: true,
    },
  },
  { timestamps: true },
);

const orderModel = model("Order", orderSchema);

export default orderModel;
