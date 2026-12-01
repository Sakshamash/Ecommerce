const Order = require("../models/order.model");
const Cart = require("../models/cart.model");
const {product:Product} = require("../models/product.model");
const mongoose = require("mongoose");


const createOrder = async (req, res) => {
  try {
    const userId = req.user._id;
    const { shippingAddress, paymentMethod } = req.body;

    if (!shippingAddress) {
      return res.status(400).json({ message: "Shipping address is required" });
    }

    // 1. Fetch user's cart from DB (never trust frontend items/prices)
    const cart = await Cart.findOne({ userId });

    if (!cart || !cart.items || cart.items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty" });
    }

    // 2. Fetch current product data & prices from DB
    const productIds = cart.items.map((item) => item.productId);
    const dbProducts = await Product.find({ _id: { $in: productIds } });

    const productMap = new Map(
      dbProducts.map((product) => [product._id.toString(), product])
    );

    let totalPrice = 0;
    const orderItems = [];

    // 3. Validate stock & compute server-side total
    for (const cartItem of cart.items) {
      const dbProduct = productMap.get(cartItem.productId.toString());

      if (!dbProduct) {
        return res.status(404).json({
          message: `Product no longer exists: ${cartItem.productId}`,
        });
      }

      // Check stock availability (do not deduct yet until payment succeeds)
      if (dbProduct.stock < cartItem.quantity) {
        return res.status(400).json({
          message: `Insufficient stock for "${dbProduct.name}". Available: ${dbProduct.stock}`,
        });
      }

      // Server-side price calculation
      totalPrice += dbProduct.price * cartItem.quantity;

      // Snapshot product details at purchase time
      orderItems.push({
        productId: dbProduct._id,
        productName: dbProduct.name,
        productPrice: dbProduct.price,
        productImage: dbProduct.thumbnail || "",
        quantity: cartItem.quantity,
      });
    }

    // 4. Create the pending order
    const newOrder = await Order.create({
      userId,
      items: orderItems,
      shippingAddress,
      totalPrice,
      paymentMethod: paymentMethod || "razorpay",
      paymentStatus: "pending",
      orderStatus: "pending",
    });

    // 5. Clear the user's cart after order creation
    cart.items = [];
    await cart.save();

    return res.status(201).json({
      success: true,
      message: "Order created successfully",
      order: newOrder,
    });
  } catch (error) {
    console.error("Create Order Error:", error);
    return res.status(500).json({
      message: "Failed to create order",
      error: error.message,
    });
  }
};

// Allowed forward-only status transitions
const ALLOWED_TRANSITIONS = {
  pending: ["paid", "cancelled"],
  paid: ["shipped", "cancelled"],
  shipped: ["delivered", "cancelled"],
  delivered: [], // Terminal state
  cancelled: [], // Terminal state
};

// ==========================================
// USER CONTROLLERS
// ==========================================

// 1. Get all orders for the logged-in user
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch your orders",
      error: error.message,
    });
  }
};

// 2. Get a single order (strictly owned by the logged-in user)
const getSingleOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid order ID" });
    }

    // Querying by both _id and userId prevents users from viewing others' orders
    const order = await Order.findOne({
      _id: id,
      userId: req.user._id,
    });

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch order",
      error: error.message,
    });
  }
};

// ==========================================
// ADMIN CONTROLLERS
// ==========================================

// 3. Get all orders (with pagination and optional status filter)
const getAllOrders = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 10);
    const skip = (page - 1) * limit;
    const { status } = req.query;

    const filter = {};
    const validStatuses = ["pending", "paid", "shipped", "delivered", "cancelled"];

    if (status) {
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          message: `Invalid status filter. Allowed: ${validStatuses.join(", ")}`,
        });
      }
      filter.orderStatus = status;
    }

    const [orders, totalOrders] = await Promise.all([
      Order.find(filter)
        .populate("userId", "name email")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Order.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      pagination: {
        totalOrders,
        currentPage: page,
        totalPages: Math.ceil(totalOrders / limit),
        limit,
      },
      orders,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch orders",
      error: error.message,
    });
  }
};

// 4. Update order status with strict transition validation
const updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { orderStatus: nextStatus } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ message: "Invalid order ID" });
    }

    if (!nextStatus) {
      return res.status(400).json({ message: "New orderStatus is required" });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    const currentStatus = order.orderStatus;

    if (currentStatus === nextStatus) {
      return res.status(400).json({
        message: `Order is already in '${currentStatus}' status`,
      });
    }

    // Check against allowed state transitions
    const allowedNextStates = ALLOWED_TRANSITIONS[currentStatus] || [];

    if (!allowedNextStates.includes(nextStatus)) {
      return res.status(400).json({
        message: `Invalid status transition from '${currentStatus}' to '${nextStatus}'`,
      });
    }

    order.orderStatus = nextStatus;

    // Optional: Sync paymentStatus if COD order is marked paid/delivered
    if (nextStatus === "paid" && order.paymentStatus === "pending") {
      order.paymentStatus = "completed";
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: `Order status updated to '${nextStatus}'`,
      order,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update order status",
      error: error.message,
    });
  }
};

module.exports = { createOrder, updateOrderStatus, getMyOrders, getSingleOrder, getAllOrders };
