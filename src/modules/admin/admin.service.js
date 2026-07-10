import shippingModel from "../../DB/models/shipping.model.js";

export const updateSettings = async (req, res, next) => {
  const { shippingPrice, freeShippingLimit, taxRate } = req.body;
  let settings = await shippingModel.findOneAndUpdate(
    {},
    {
      shippingPrice,
      freeShippingLimit,
      taxRate,
    },
    { returnDocument: "after", runValidators: true },
  );

  if (!settings) {
    settings = await shippingModel.create({
      shippingPrice,
      freeShippingLimit,
      taxRate,
    });
  }

  return res.status(200).json({
    success: true,
    message: "settings updated successfully",
    settings,
  });
};
