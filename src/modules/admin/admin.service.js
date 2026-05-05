import shippingModel from "../../DB/models/shipping.model.js";

export const updateSettings = async (req, res, next) => {
  const {shippingPrice , freeShippingLimit} = req.body
  let settings = await shippingModel.findOneAndUpdate(
    {},
    {
      shippingPrice,
      freeShippingLimit,
    },
    { returnDocument: "after", runValidators: true },
  );

  if (!settings) {
    settings = await shippingModel.create({
      shippingPrice,
      freeShippingLimit,
    });
  }

  return res.status(200).json({
    success: true,
    message: "settings updated successfully",
    settings,
  });
};
