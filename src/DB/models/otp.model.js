import { model, Schema, Types } from "mongoose";

const otpSchema = new Schema(
  {
    userId: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
    otp: {
      type: String,
      required: true,
    },
  },
  { timestamps: true },
);

otpSchema.index({ createdAt: 1 }, { expireAfterSeconds: 600 });

const otpModel = model("Otp", otpSchema);

export default otpModel;
