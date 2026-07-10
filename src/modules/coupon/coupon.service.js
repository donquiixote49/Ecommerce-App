import cartModel from "../../DB/models/cart.model.js";
import couponModel, { discountTypes } from "../../DB/models/coupon.model.js";
import shippingModel from "../../DB/models/shipping.model.js";
import {
  calcDiscountAmount,
  calcShipping,
  getCartItemsPrice,
  recalculateCart,
  roundMoney,
  validateCoupon,
  TAX_RATE,
  FREE_SHIPPING_LIMIT,
  SHIPPING_PRICE,
} from "../../utils/helpers/helpers.js";

export const createCoupon = async (req, res, next) => {
  const { code, discountType, discountValue, expiresAt } = req.body;

  if (!code || !discountType || discountValue === undefined)
    return next(
      new Error("code , discountType and discountValue are required", {
        cause: 400,
      }),
    );

  if (new Date(expiresAt) <= new Date())
    return next(
      new Error("coupon expire date must be in the future", { cause: 400 }),
    );

  const coupon = await couponModel.create({ ...req.body });
  return res
    .status(201)
    .json({ success: true, message: "coupon created successfully", coupon });
};

export const updateCoupon = async (req, res, next) => {
  const { couponId } = req.params;

  const coupon = await couponModel.findByIdAndUpdate(couponId, req.body, {
    returnDocument: "after",
    runValidators: true,
  });

  if (!coupon) return next(new Error("coupon not found", { cause: 404 }));
  return res
    .status(200)
    .json({ success: true, message: "coupon updated successfully", coupon });
};

export const validateCouponForCart = async (req, res, next) => {
  const userId = req.user._id;
  const { couponCode } = req.body;
  if (!couponCode)
    return next(new Error("coupon code is required", { cause: 400 }));

  const cart = await cartModel.findOne({ userId });
  if (!cart || cart.items.length === 0)
    return next(new Error("cart is empty", { cause: 404 }));

  await recalculateCart(cart);
  
  const itemsPrice = await getCartItemsPrice(cart);

  const coupon = await couponModel.findOne({
    code: couponCode.toUpperCase().trim(),
    isActive: true,
  });

  const shippingSettings = await shippingModel.findOne();
  const settings = shippingSettings || {
    shippingPrice: SHIPPING_PRICE,
    freeShippingLimit: FREE_SHIPPING_LIMIT,
    taxRate: TAX_RATE,
  };

  validateCoupon({ coupon, itemsPrice });

  const discountAmount = calcDiscountAmount({ coupon, itemsPrice });
  const priceAfterDicount = roundMoney(itemsPrice - discountAmount);
  const shippingPrice = calcShipping({
    price: priceAfterDicount,
    settings,
  });
  const taxPrice = roundMoney(priceAfterDicount * settings.taxRate);
  const totalPrice = roundMoney(priceAfterDicount + shippingPrice + taxPrice);

  return res.status(200).json({
    success: true,
    message: "coupon is valid",
    productDetails: {
      itemsPrice,
      discountAmount,
      shippingPrice,
      taxPrice,
      totalPrice,
    },
    coupon: {
      code: coupon.code,
      discountTypes: coupon.discountType,
      discountValue: coupon.discountValue,
      maxDiscountAmount: coupon.maxDiscountAmount,
    },
  });
};
