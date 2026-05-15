import couponModel, { discountTypes } from "../../DB/models/coupon.model.js";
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

  if (coupon.maxDicountAmount != null)
    discountAmount = Math.min(discountAmount, coupon.maxDicountAmount);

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

export const validateCoupon = async ({ couponCode, itemsPrice, session }) => {
  if (!couponCode || !itemsPrice)
    throw new Error("coupon code and itemsPrice  are required", { cause: 400 });
  const query = couponModel.findOne({
    code: couponCode.toUpperCase().trim(),
    isActive: true,
  });

  if (query) {
    query.session(session);
  }

  const coupon = await query;

  if (!coupon) throw new Error("invalid coupon", { cause: 400 });

  if (coupon.expiresAt && coupon.expiresAt <= Date.now())
    throw new Error("coupon has expired", { cause: 400 });

  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit)
    throw new Error("coupon usage limit reached", { cause: 400 });

  if (itemsPrice < coupon.minOrderAmount)
    throw new Error(`Minimum order amount is ${coupon.minOrderAmount}`, {
      cause: 400,
    });

  coupon.usedCount += 1;
  await coupon.save({ session });
};

export const calcShipping = ({ price, settings }) => {
  return price >= settings?.freeShippingLimit ? 0 : settings?.shippingPrice;
};

export const buildOrderAndUpdateStock = async ({ cart, session }) => {
  const orderItems = [];
  let itemsPrice = 0;

  for (const item of cart.items) {
    const product = await productModel
      .findById(item.productId)
      .session(session);

    if (!product) throw new Error("product not found", { cause: 404 });
    if (item.quantity < 1)
      throw new Error("invalid product quantity", { cause: 400 });

    if (product.stock < item.quantity)
      throw new Error(`not enough stock for ${product.name}`, { cause: 404 });

    const subtotal = roundMoney(product.price * item.quantity);

    const image = product.productImages[0]?.secure_url;

    orderItems.push({
      productId: product._id,
      name: product.name,
      image,
      price: product.price,
      quantity: item.quantity,
      subtotal,
    });
    itemsPrice += subtotal;
    product.stock -= item.quantity;
    await product.save({ session });
  }
  return { orderItems, itemsPrice: roundMoney(itemsPrice) };
};

export const restoreOrderStock = async ({ order, session }) => {
  for (const item of order.items) {
    await productModel.updateOne(
      { _id: item.productId },
      { $inc: { stock: item.quantity } },
      { session },
    );
  }
};



