import { discountTypes } from "../../DB/models/coupon.model.js";
import productModel from "../../DB/models/product.model.js";
import shippingModel from "../../DB/models/shipping.model.js";

export const TAX_RATE = 0.14;
export const FREE_SHIPPING_LIMIT = 1000;
export const SHIPPING_PRICE = 50;

export const roundMoney = (value) =>
  Math.round((Number(value) + Number.EPSILON) * 100) / 100;

export const calcDiscountAmount = ({ coupon, itemsPrice }) => {
  let discountAmount = 0;

  if (coupon.discountType === discountTypes.fixed)
    discountAmount = coupon.discountValue;

  if (coupon.discountType === discountTypes.percentage) {
    discountAmount = itemsPrice * (coupon.discountValue / 100);
  }

  if (coupon.maxDiscountAmount != null)
    discountAmount = Math.min(discountAmount, coupon.maxDiscountAmount);

  return roundMoney(Math.min(discountAmount, itemsPrice));
};

export const getCartItemsPrice = async (cart) => {
  let itemsPrice = 0;
  for (const item of cart.items) {
    const product = await productModel.findById(item.productId);
    if (!product) throw new Error("product not found", { cause: 404 });
    itemsPrice += product.price * item.quantity;
  }
  return roundMoney(itemsPrice);
};

export const validateCoupon = ({ coupon, itemsPrice }) => {
  if (!coupon) throw new Error("invalid coupon", { cause: 400 });

  if (coupon.expiresAt && coupon.expiresAt <= Date.now())
    throw new Error("coupon has expired", { cause: 400 });

  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit)
    throw new Error("coupon usage limit reached", { cause: 400 });

  if (itemsPrice < coupon.minOrderAmount)
    throw new Error(`Minimum order amount is ${coupon.minOrderAmount}`, {
      cause: 400,
    });

  return true;
};

export const calcShipping = ({ price, settings }) => {
  return price >= settings?.freeShippingLimit ? 0 : settings?.shippingPrice;
};









export const recalculateCart = async (cart) => {
  let isCartChanged = false;

  const updatedItems = [];

  for (const item of cart.items) {
    const product = await productModel.findById(item.productId);
    if (!product) {
      isCartChanged = true;
      continue;
    }

    if (item.price !== product.price) {
      item.price = product.price;
      isCartChanged = true;
    }

    if (item.quantity > product.stock) {
      item.quantity = product.stock;
      isCartChanged = true;
    }

    if (product.stock === 0) {
      item.quantity = 0;
      isCartChanged = true;
    }

    updatedItems.push(item);
  }

  if (isCartChanged || cart.items.length !== updatedItems.length) {
    cart.items = updatedItems;
    cart.calcTotalPrice();
    await cart.save();
  }
};
