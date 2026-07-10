import categoryModel from "../../DB/models/category.model.js";
import randomstring from "randomstring";
import cloudinary from "../../utils/fileUploading/cloudinary.config.js";

export const createCategory = async (req, res, next) => {
  const { name } = req.body;
  const cloudFolder = `${name}${randomstring.generate({ length: 8, charset: "numeric" })}`;
  const checkCategory = await categoryModel.findOne({ name });
  if (checkCategory)
    return next(new Error("this category is already exist", { cause: 400 }));
  let logo;
  if (!req.file)
    return next(new Error("please provide a category logo", { cause: 400 }));

  const { secure_url, public_id } = await cloudinary.uploader.upload(
    req.file.path,
    {
      folder: `${process.env.CLOUDINARY_Folder_NAME}/Categories/Logos/${cloudFolder}`,
    },
  );
  logo = { secure_url, public_id };
  const category = await categoryModel.create({
    ...req.body,
    logo,
    cloudFolder,
  });

  return res.status(201).json({
    success: true,
    message: "category created successfully",
    category,
  });
};

export const updateCategory = async (req, res, next) => {
  const { id } = req.params;
  const { name } = req.body;
  const category = await categoryModel.findById(id);
  if (!category) return next(new Error("category is not found"));

  const updateData = {};

  if (name) {
    updateData.name = name;
    updateData.slug = name.toLowerCase().replace(/\s+/g, "-");
  }

  if (req.file) {
    if (category.logo && category.logo.public_id) {
      await cloudinary.uploader.destroy(category.logo.public_id);
    }
    const { secure_url, public_id } = await cloudinary.uploader.upload(
      req.file.path,
      {
        folder: `${process.env.CLOUDINARY_Folder_NAME}/Categories/Logos/${category.cloudFolder}`,
      },
    );
    updateData.logo = { secure_url, public_id };
  }

  const updatedCategory = await categoryModel.updateOne(
    { _id: id },
    { $set: updateData },
  );
  return res
    .status(200)
    .json({ success: true, message: "Category updated successfully" });
};



export const deleteCategory = async (req, res, next) => {
  const { id } = req.params;
  const category = await categoryModel.findById(id);
  if (!category) return next(new Error("category is not found", { cause: 404 }));
  await cloudinary.api.delete_resources([category.logo.public_id]);
  await cloudinary.api.delete_folder(
    `${process.env.CLOUDINARY_Folder_NAME}/Categories/Logos/${category.cloudFolder}`,
  );
  await categoryModel.deleteOne({ _id: id });
  return res
    .status(200)
    .json({ success: true, message: "brand deleted successfully" });
};



export const getAllCategories = async (req, res, next) => {
  let { page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;
  const totalDocs = await categoryModel.countDocuments();

  const categories = await categoryModel
    .find()
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  if (categories.length == 0)
    return next(new Error("no categories were found", { cause: 404 }));
  return res.status(200).json({
    success: true,
    data: categories,
    currentPage: page,
    totalPages: Math.ceil(totalDocs / limit),
    totalCategories: totalDocs,
  });
};

export const getCategoryById = async (req, res, next) => {
  const { id } = req.params;
  const category = await categoryModel.findById(id);
  if (!category) return next(new Error("category is not found", { cause: 404 }));
  return res.status(200).json({ success: true, data: category });
  
};
   