import { model, Schema } from "mongoose";

export const discountTypes = {
  fixed: "fixed",
  percentage: "percentage",
};

const couponSchema = new Schema(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      index: true,
    },

    discountType: {
      type: String,
      enum: Object.values(discountTypes),
      required: true,
    },
    discountValue: {
      type: Number,
      required: true,
      min: 0,
    },
    maxDiscountAmount: {
      type: Number,
      min: 0,
      default: null,
    },
    minOrderAmount: {
      type: Number,
      min: 0,
      default: 0,
    },
    usageLimit: {
      type: Number,
      min: 1,
      default: null,
    },
    usedCount: {
      type: Number,
      min: 0,
      default: 0,
    },
    expiresAt: {
      type: Date,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true },
);

couponSchema.pre("validate", function () {
  if (
    this.discountType === discountTypes.percentage &&
    this.discountValue > 100
  ) {
    this.invalidate(
      "discountValue",
      "percentage discount cannot be greater than 100",
    );
  }
});

const couponModel = model("Coupon", couponSchema);

export default couponModel;
