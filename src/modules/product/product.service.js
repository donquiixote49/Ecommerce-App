import productModel from "../../DB/models/product.model.js";
import randomstring from "randomstring";
import cloudinary from "../../utils/fileUploading/cloudinary.config.js";
import brandModel from "../../DB/models/brand.model.js";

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

export const getAllProducts = async (req, res, next) => {
  let {
    page = 1,
    limit = 10,
    keyword,
    category,
    minPrice,
    maxPrice,
    sort,
  } = req.query;

  page = Number(page) || 1;
  limit = Number(limit) || 10;
  const skip = (page - 1) * limit;

  let filter = {};

  // search by keyword in name or description
  if (keyword) {
    filter.$text = { $search: keyword };
  }

  // category filter
  if (category) {
    filter.categoryId = category;
  }

  // price range filter

  if (minPrice || maxPrice) {
    filter.price = {};

    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }

  // sorting
  let sortOption = {};
  if (sort === "price") sortOption.price = 1;
  else if (sort === "-price") sortOption.price = -1;
  else sortOption.createdAt = -1;

  const totalProducts = await productModel.countDocuments(filter);

  const products = await productModel
    .find(filter)
    .sort(sortOption)
    .skip(skip)
    .limit(limit);

  if (!products.length)
    return next(new Error("no products were found", { cause: 404 }));

  return res.status(200).json({
    success: true,
    data: products,
    currentPage: page,
    totalPages: Math.ceil(totalProducts / limit),
    totalProducts,
  });
};

export const getProductById = async (req, res, next) => {
  const { id } = req.params;
  const product = await productModel.findById(id);
  if (!product) return next(new Error("product is not found", { cause: 404 }));
  return res.status(200).json({ success: true, data: product });
};

export const getProductsByCategory = async (req, res, next) => {
  let { page = 1, limit = 3 } = req.query;
  const skip = (page - 1) * limit;

  const { categoryId } = req.params;
  const totalProducts = await productModel.countDocuments({ categoryId });

  const products = await productModel
    .find({ categoryId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);
  if (products.length === 0)
    return next(new Error("no products were found ", { cause: 404 }));
  return res.status(200).json({
    success: true,
    data: products,
    currentPage: page,
    totalPages: Math.ceil(totalProducts / limit),
    totalProducts,
  });
};

export const getProductsByBrand = async (req, res, next) => {
  let { page = 1, limit = 3 } = req.query;
  const skip = (page - 1) * limit;

  const { brandId } = req.params;
  const totalProducts = await productModel.countDocuments({ brand: brandId });

  const products = await productModel
    .find({ brand: brandId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);
  if (products.length === 0)
    return next(new Error("no products were found ", { cause: 404 }));
  return res.status(200).json({
    success: true,
    data: products,
    currentPage: page,
    totalPages: Math.ceil(totalProducts / limit),
    totalProducts,
  });
};
