import Cart from "../models/Cart.js";
import Product from "../models/Product.js";

const calculateSummary = (cart) => {
  const totalItems = cart.items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.items.reduce((sum, item) => sum + item.quantity * item.price, 0);

  return {
    ...cart.toObject(),
    totalItems,
    totalPrice
  };
};

const getCart = async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    res.json(calculateSummary(cart));
  } catch (error) {
    next(error);
  }
};

const addToCart = async (req, res, next) => {
  try {
    const { productId, quantity = 1 } = req.body;
    const parsedQuantity = Math.max(1, Number(quantity) || 1);

    const product = await Product.findById(productId);

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId
    );

    if (itemIndex > -1) {
      const nextQuantity = cart.items[itemIndex].quantity + parsedQuantity;

      if (nextQuantity > product.countInStock) {
        res.status(400);
        throw new Error("Requested quantity exceeds available stock");
      }

      cart.items[itemIndex].quantity = nextQuantity;
    } else {
      if (parsedQuantity > product.countInStock) {
        res.status(400);
        throw new Error("Requested quantity exceeds available stock");
      }

      cart.items.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity: parsedQuantity
      });
    }

    cart.items = cart.items.filter((item) => item.quantity > 0);
    await cart.save();

    res.status(201).json(calculateSummary(cart));
  } catch (error) {
    next(error);
  }
};

const updateCartItem = async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const cart = await Cart.findOne({ user: req.user._id });
    const parsedQuantity = Number(quantity);

    if (!cart) {
      res.status(404);
      throw new Error("Cart not found");
    }

    const item = cart.items.find(
      (cartItem) => cartItem.product.toString() === req.params.productId
    );

    if (!item) {
      res.status(404);
      throw new Error("Item not found in cart");
    }

    const product = await Product.findById(req.params.productId);

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    if (parsedQuantity > product.countInStock) {
      res.status(400);
      throw new Error("Requested quantity exceeds available stock");
    }

    item.quantity = parsedQuantity;
    cart.items = cart.items.filter((cartItem) => cartItem.quantity > 0);
    await cart.save();

    res.json(calculateSummary(cart));
  } catch (error) {
    next(error);
  }
};

const removeCartItem = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      res.status(404);
      throw new Error("Cart not found");
    }

    cart.items = cart.items.filter(
      (item) => item.product.toString() !== req.params.productId
    );

    await cart.save();
    res.json(calculateSummary(cart));
  } catch (error) {
    next(error);
  }
};

const clearCart = async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      res.status(404);
      throw new Error("Cart not found");
    }

    cart.items = [];
    await cart.save();
    res.json(calculateSummary(cart));
  } catch (error) {
    next(error);
  }
};

export { getCart, addToCart, updateCartItem, removeCartItem, clearCart };
