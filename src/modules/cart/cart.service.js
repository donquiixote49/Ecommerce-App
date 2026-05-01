import cartModel from "../../DB/models/cart.model.js";
import productModel from "../../DB/models/product.model.js";

export const addToCart = async (req, res, next) => {
  const userId = req.user._id;
  const { productId , quantity } = req.body;

  const product = await productModel.findById(productId);
  if (!product) return next(new Error("product not found", { cause: 400 }));

  if (product.stock < 1)
    return next(new Error("product is out of stock", { cause: 400 }));
  const cart = await cartModel.findOne({ userId });

  if (!cart) {
    cart = await cartModel.create({
      userId,
      items: [
        {
          productId,
          quantity: 1,
          price: product.price,
        },
      ],
      totalPrice: product.price,
    });
    return res.status(201).json({ message: "Product added to cart", cart });
  }

  // check if the product is already in the cart
  const itemExists = cart.items.find(
    (item) => item.productId.toString() === productId.toString(),
  );

  if (itemExists) {
    itemExists.quantity += 1;
  } else {
    cart.items.push({ productId, price: product.price, quantity: 1 });
  }

  // update total price
  cart.totalPrice = cart.items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  await cart.save();
  return res.status(200).json({ message: "Product added to cart", cart });
};
