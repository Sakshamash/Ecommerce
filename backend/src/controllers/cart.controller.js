const Cart = require("../models/cart.model");
const {product:Product} = require("../models/product.model"); // Adjust path to your Product model

// Helper: Formats items, flags unavailable/out-of-stock products, and calculates server total
const formatCartResponse = (cart) => {
  let subtotal = 0;
  const formattedItems = [];

  for (const item of cart.items) {
    const product = item.productId;

    // Skip if product was hard-deleted from DB
    if (!product) continue;

    // Check if soft-deleted or out of stock
    if (product.isDeleted) {
      formattedItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        itemTotal: 0,
        status: "UNAVAILABLE",
        message: "This product is no longer available.",
      });
      continue;
    }

    if (product.stock === 0) {
      formattedItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        itemTotal: 0,
        status: "OUT_OF_STOCK",
        message: "Out of stock.",
      });
      continue;
    }

    if (item.quantity > product.stock) {
      formattedItems.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        availableStock: product.stock,
        itemTotal: 0,
        status: "INSUFFICIENT_STOCK",
        message: `Only ${product.stock} left in stock.`,
      });
      continue;
    }

    // Valid item: add to server-calculated subtotal
    const itemTotal = product.price * item.quantity;
    subtotal += itemTotal;

    formattedItems.push({
      productId: product._id,
      name: product.name,
      price: product.price,
      quantity: item.quantity,
      itemTotal,
      status: "AVAILABLE",
      message: null,
    });
  }

  return {
    items: formattedItems,
    subtotal: Math.round(subtotal * 100) / 100,
  };
};

const getCart = async (req, res) => {
  try {
    const userCart = await Cart.findOne({ userId: req.user.id }).populate(
      "items.productId",
      "name price stock isDeleted"
    );

    if (!userCart || userCart.items.length === 0) {
      return res.status(200).json({ message: "Cart is empty", items: [], subtotal: 0 });
    }

    // Remove hard-deleted null references if any exist
    const validRawItems = userCart.items.filter((item) => item.productId !== null);
    if (validRawItems.length !== userCart.items.length) {
      userCart.items = validRawItems;
      await userCart.save();
    }

    const cartData = formatCartResponse(userCart);
    res.status(200).json(cartData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addToCart = async (req, res) => {
  try {
    const { productId, quantity = 1 } = req.body;

    if (!productId || !Number.isInteger(quantity) || quantity < 1) {
      return res
        .status(400)
        .json({ message: "Valid Product ID and quantity (at least 1) are required" });
    }

    const product = await Product.findOne({ _id: productId, isDeleted: { $ne: true } });
    if (!product) {
      return res.status(404).json({ message: "Product not found or unavailable" });
    }

    let existingCart = await Cart.findOne({ userId: req.user.id });

    if (existingCart) {
      const existingItemIndex = existingCart.items.findIndex(
        (item) => item.productId.toString() === productId
      );

      const newQuantity =
        existingItemIndex !== -1
          ? existingCart.items[existingItemIndex].quantity + quantity
          : quantity;

      if (existingItemIndex !== -1) {
        existingCart.items[existingItemIndex].quantity = newQuantity;
      } else {
        existingCart.items.push({ productId, quantity });
      }
      await existingCart.save();
    } else {
      if (quantity > product.stock) {
        return res.status(400).json({
          message: `Cannot add item. Only ${product.stock} left in stock.`,
        });
      }
      existingCart = new Cart({
        userId: req.user.id,
        items: [{ productId, quantity }],
      });
      await existingCart.save();
    }

    await existingCart.populate("items.productId", "name price stock isDeleted");
    res.status(201).json({
      message: "Item added to cart",
      ...formatCartResponse(existingCart),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateCart = async (req, res) => {
  try {
    // Supports /:productId, /:id, or body.productId
    const productId = req.params.productId || req.params.id || req.body?.productId;
    const quantity = Number(req.body?.quantity);

    if (!productId || !Number.isInteger(quantity) || quantity < 1) {
      return res
        .status(400)
        .json({ message: "Valid Product ID and quantity (at least 1) are required" });
    }

    const product = await Product.findOne({ _id: productId, isDeleted: { $ne: true } });
    if (!product) {
      return res.status(404).json({ message: "Product is no longer available" });
    }

    if (quantity > product.stock) {
      return res.status(400).json({
        message: `Only ${product.stock} unit(s) available in stock`,
      });
    }

    const existingCart = await Cart.findOne({ userId: req.user.id });
    if (!existingCart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const existingItemIndex = existingCart.items.findIndex(
      (item) => item.productId && item.productId.toString() === productId
    );
    if (existingItemIndex === -1) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    existingCart.items[existingItemIndex].quantity = quantity;
    await existingCart.save();

    await existingCart.populate("items.productId", "name price stock isDeleted");
    res.status(200).json({
      message: "Item updated in cart",
      ...formatCartResponse(existingCart),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const removeFromCart = async (req, res) => {
  try {
    // Supports both /:productId and /:id without invalid destructuring
    const productId = req.params.productId || req.params.id;
    if (!productId) {
      return res.status(400).json({ message: "Product ID is required" });
    }

    const existingCart = await Cart.findOne({ userId: req.user.id });
    if (!existingCart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const existingItemIndex = existingCart.items.findIndex(
      (item) => item.productId && item.productId.toString() === productId
    );
    if (existingItemIndex === -1) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    existingCart.items.splice(existingItemIndex, 1);
    await existingCart.save();

    await existingCart.populate("items.productId", "name price stock isDeleted");
    res.status(200).json({
      message: "Item removed from cart",
      ...formatCartResponse(existingCart),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const clearCart = async (req, res) => {
  try {
    const existingCart = await Cart.findOne({ userId: req.user.id });
    if (!existingCart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    existingCart.items = [];
    await existingCart.save();
    res.status(200).json({ message: "Cart cleared", items: [], subtotal: 0 });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCart, addToCart, updateCart, removeFromCart, clearCart };
