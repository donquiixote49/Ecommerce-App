import productModel from "../../DB/models/product.model.js";
import randomstring from "randomstring";
import cloudinary from "../../utils/fileUploading/cloudinary.config.js";

export const createProduct = async (req, res, next) => {
  const { name } = req.body;
  const cloudFolder = `${name}${randomstring.generate({ length: 8, charset: "numeric" })}`;
  const checkProduct = await productModel.findOne({ name });
  if (checkProduct)
    return next(new Error("product is already exist ", { cause: 400 }));
  let images = [];

  if (!req.files.length)
    return next(
      new Error("please provide at least one image for the product", {
        cause: 400,
      }),
    );

  for (const file of req.files) {
    const { secure_url, public_id } = await cloudinary.uploader.upload(
      file.path,
      {
        folder: `${process.env.CLOUDINARY_Folder_NAME}/Products/${cloudFolder}`,
      },
    );
    images.push({ secure_url, public_id });
  }

  const product = await productModel.create({
    ...req.body,
    cloudFolder,
    productImages: images,
  });
  return res
    .status(201)
    .json({ message: " a new product created successfully ", product });
};

export const updateProduct = async (req, res, next) => {
  const { productId } = req.params;
  const product = await productModel.findById(productId);
  if (!product) return next(new Error("product not found", { cause: 404 }));

  // Update text fields first
  Object.assign(product, req.body);

  // Handle file uploads if files are provided
  if (req.files && req.files.length > 0) {
    // Delete old images from Cloudinary
    for (const image of product.productImages) {
      await cloudinary.uploader.destroy(image.public_id);
    }

    let images = [];
    for (const file of req.files) {
      const { secure_url, public_id } = await cloudinary.uploader.upload(
        file.path,
        {
          folder: `${process.env.CLOUDINARY_Folder_NAME}/Products/${product.cloudFolder}`,
        },
      );
      images.push({ secure_url, public_id });
    }
    product.productImages = images;
  }

  await product.save();
  return res
    .status(200)
    .json({ message: "product updated successfully", product });
};

export const deleteProduct = async (req, res, next) => {
  const { productId } = req.params;
  const product = await productModel.findById(productId);
  if (!product) return next(new Error("product is not found", { cause: 404 }));

  // delete images from cloudinary
  for (const image of product.productImages) {
    await cloudinary.uploader.destroy(image.public_id);
  }

  // delete cloudinary folder
  await cloudinary.api.delete_folder(
    `${process.env.CLOUDINARY_Folder_NAME}/Products/${product.cloudFolder}`,
  );
  await productModel.deleteOne({ _id: productId });
  return res.status(200).json({ message: "product deleted successfully" });
};
