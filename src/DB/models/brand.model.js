import { model, Schema } from "mongoose";

const brandSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    logo: {
      secure_url: String,
      public_id: String,
    },
    cloudFolder: String,
  },
  { timestamps: true },
);

const brandModel = model("Brand", brandSchema);

export default brandModel;
