import cartModel from "../../DB/models/cart.model.js";
import productModel from "../../DB/models/product.model.js";
import { recalculateCart } from "../../utils/helpers/helpers.js";

export const addToCart = async (req, res, next) => {
  const userId = req.user._id;
  const { productId, quantity = 1 } = req.body;

  const product = await productModel.findById(productId);
  if (!product) return next(new Error("product not found", { cause: 400 }));

  if (product.stock < 1)
    return next(new Error("product is out of stock", { cause: 400 }));

  if (quantity < 1)
    return next(new Error("quantity must be greater than 0", { cause: 400 }));

  if (product.stock < quantity)
    return next(
      new Error(`only ${product.stock} items are available in stock`, {
        cause: 400,
      }),
    );

  let cart = await cartModel.findOne({ userId });

  if (cart) {
    await recalculateCart(cart);
  }

  if (!cart) {
    cart = await cartModel.create({
      userId,
      items: [
        {
          productId,
          quantity,
          price: product.price,
        },
      ],
      totalPrice: product.price * quantity,
    });
    return res.status(201).json({ message: "Product added to cart", cart });
  }

  // check if the product is already in the cart
  const itemExists = cart.items.find(
    (item) => item.productId.toString() === productId.toString(),
  );

  if (itemExists) {
    const newQuantity = itemExists.quantity + quantity;
    if (product.stock < newQuantity) {
      return next(
        new Error(`Cannot add more. Only ${product.stock} items are available in stock`, {
          cause: 400,
        })
      );
    }
    itemExists.quantity = newQuantity;
    itemExists.price = product.price;
  } else {
    cart.items.push({ productId, price: product.price, quantity });
  }

  cart.calcTotalPrice();

  await cart.save();
  return res.status(200).json({ message: "Product added to cart", cart });
};

export const updateCart = async (req, res, next) => {
  const userId = req.user._id;
  const { productId } = req.params;
  const { quantity } = req.body;
  const cart = await cartModel.findOne({ userId });
  if (quantity < 0)
    return next(
      new Error("quantity cant be a negative number", { cause: 400 }),
    );
  if (!cart) return next(new Error(" cart is not found", { cause: 404 }));

  const itemIndex = cart.items.findIndex(
    (item) => item.productId.toString() === productId.toString(),
  );
  if (itemIndex === -1)
    return next(new Error("product is not in the cart", { cause: 404 }));

  if (quantity === 0) {
    cart.items.splice(itemIndex, 1);
  } else {
    const product = await productModel.findById(productId);
    if (!product) return next(new Error("product not found", { cause: 404 }));
    if (product.stock < quantity) {
      return next(
        new Error(`only ${product.stock} items are available in stock`, {
          cause: 400,
        }),
      );
    }
    cart.items[itemIndex].quantity = quantity;
    cart.items[itemIndex].price = product.price;
  }

  await recalculateCart(cart);

  return res.status(200).json({
    success: true,
    message:
      quantity === 0 ? "product removed from cart" : "Product quantity updated",
    cart,
  });
};

export const removeFromCart = async (req, res, next) => {
  const userId = req.user._id;
  const { productId } = req.params;

  const cart = await cartModel.findOne({ userId });
  if (!cart) return next(new Error("cart is not found", { cause: 404 }));

  const itemIndex = cart.items.findIndex(
    (item) => item.productId.toString() === productId.toString(),
  );

  if (itemIndex === -1)
    return next(new Error("product is not found in the cart ", { cause: 404 }));
  cart.items.splice(itemIndex, 1);

  await recalculateCart(cart);
  return res
    .status(200)
    .json({ success: true, message: "product removed from cart", cart });
};

export const clearCart = async (req, res, next) => {
  const userId = req.user._id;

  const cart = await cartModel.findOne({ userId });
  if (!cart) return next(new Error("cart is not found", { cause: 404 }));

  cart.items = [];
  cart.totalPrice = 0;
  await cart.save();
  return res
    .status(200)
    .json({ success: true, message: "cart cleared successfully", cart });
};

export const getCart = async (req, res, next) => {
  const userId = req.user._id;
  const cart = await cartModel.findOne({ userId });
  if (!cart) return next(new Error("cart is not found", { cause: 404 }));

  await recalculateCart(cart);
  return res.status(200).json({ success: true, cart });
};
