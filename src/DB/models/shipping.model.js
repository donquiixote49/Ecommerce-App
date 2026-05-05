import { model, Schema } from "mongoose";

const shippingSchema = new Schema(
  {
    shippingPrice: {
      type: Number,
      required: true,
      default: 50,
    },
    freeShippingLimit: {
      type: Number,
      required: true,
      default: 1000,
    },
  },
  { timestamps: true },
);

const shippingModel = model("Shipping", shippingSchema);

export default shippingModel;
