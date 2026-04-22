import { model, Schema, Types } from "mongoose";
import slugify from "slugify";

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 0,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    brand: {
      type: Types.ObjectId,
      ref: "Brand",
      required: true,
    },
    categoryId: {
      type: Types.ObjectId,
      ref: "Category",
      required: true,
    },
    subCategoryId: {
      type: Types.ObjectId,
      ref: "Category",
      required: true,
    },
    productImages: [
      {
        secure_url: String,
        public_id: String,
      },
    ],
    cloudFolder:{
      type:String,
      required:true,
    }
  },
  { timestamps: true },
);

productSchema.pre("save", async function () {
  if (this.isModified("name")) {
    this.slug = slugify(this.name, { lower: true, strict: true });
  }
});

productSchema.virtual("inStock").get(function () {
  return this.quantity > 0;
});

productSchema.index({ name: "text", description: "text" });

const productModel = model("Product", productSchema);

export default productModel;
