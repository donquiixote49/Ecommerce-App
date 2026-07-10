import brandModel from "../../DB/models/brand.model.js";
import cloudinary from "../../utils/fileUploading/cloudinary.config.js";
import randomstring from "randomstring";

export const createBrand = async (req, res, next) => {
  const { name } = req.body;

  const cloudFolder = `${name}${randomstring.generate({ length: 8, charset: "numeric" })}`;

  const checkBrand = await brandModel.findOne({ name });
  if (checkBrand)
    return next(new Error("this brand is already exists", { cause: 400 }));
  let logo;

  if (!req.file)
    return next(new Error("please provide a brand logo", { cause: 400 }));

  const { secure_url, public_id } = await cloudinary.uploader.upload(
    req.file.path,
    {
      folder: `${process.env.CLOUDINARY_Folder_NAME}/Brands/Logos/${cloudFolder}`,
    },
  );
  logo = { secure_url, public_id };

  const brand = await brandModel.create({ name, cloudFolder, logo });
  return res
    .status(201)
    .json({ message: "a new brand created successfully", brand });
};

export const updateBrand = async (req, res, next) => {
  const { id } = req.params;
  const { name } = req.body;
  const brand = await brandModel.findById(id);
  if (!brand) return next(new Error("brand is not found", { cause: 404 }));

  const updateData = {};

  if (name) updateData.name = name;

  if (req.file) {
    if (brand.logo && brand.logo.public_id) {
      await cloudinary.uploader.destroy(brand.logo.public_id);
    }
    const { secure_url, public_id } = await cloudinary.uploader.upload(
      req.file.path,
      {
        folder: `${process.env.CLOUDINARY_Folder_NAME}/Brands/Logos/${brand.cloudFolder}`,
      },
    );
    updateData.logo = { secure_url, public_id };
  }

  const updatedBrand = await brandModel.updateOne(
    { _id: id },
    { $set: updateData },
  );

  return res
    .status(200)
    .json({ message: "brand updated successfully", updatedBrand });
};

export const deleteBrand = async (req, res, next) => {
  const { id } = req.params;
  const brand = await brandModel.findById(id);
  if (!brand) return next(new Error("brand is not found", { cause: 404 }));
  await cloudinary.api.delete_resources([brand.logo.public_id]);
  await cloudinary.api.delete_folder(
    `${process.env.CLOUDINARY_Folder_NAME}/Brands/Logos/${brand.cloudFolder}`,
  );
  await brandModel.deleteOne({ _id: id });
  return res
    .status(200)
    .json({ success: true, message: "brand deleted successfully" });
};

export const getAllBrands = async (req, res, next) => {
  let { page = 1, limit = 10 } = req.query;
  const skip = (page - 1) * limit;
  const totalDocs = await brandModel.countDocuments();

  const brands = await brandModel
    .find()
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  if (brands.length == 0)
    return next(new Error("no brands were found", { cause: 404 }));
  return res.status(200).json({
    success: true,
    data: brands,
    currentPage: page,
    totalPages: Math.ceil(totalDocs / limit),
    totalBrands: totalDocs,
  });
};

export const getBrandById = async (req, res, next) => {
  const { id } = req.params;
  const brand = await brandModel.findById(id);
  if (!brand) return next(new Error("brand is not found", { cause: 404 }));
  return res.status(200).json({ success: true, data: brand });
  
};
