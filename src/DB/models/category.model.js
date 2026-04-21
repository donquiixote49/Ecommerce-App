import { model, Schema, Types } from "mongoose";

const categorySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    slug: {
      type: String,
      lowercase: true,
      
    },
    parentCategory: {
      type: Types.ObjectId,
      ref: "Category",
      default: null,
    },
    logo: {
      secure_url: String,
      public_id: String,
    },
    cloudFolder: String,
  },
  { timestamps: true },
);

categorySchema.pre("save", async function () {
  if (this.isModified("name")) {
    this.slug = this.name.toLowerCase().replace(/\s+/g, "-");
  }
});

categorySchema.index({ parentCategory: 1 });

const categoryModel = model("Category", categorySchema);

export default categoryModel;
