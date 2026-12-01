const express = require("express");
const router = express.Router();
const {
  createOrder,
  getMyOrders,
  getSingleOrder,
  getAllOrders,
  updateOrderStatus,
} = require("../controllers/order.controller");
const authMiddleware = require("../middleware/auth.middleware");

// User routes
router.post("/", authMiddleware, createOrder);
router.get("/my-orders", authMiddleware, getMyOrders);
router.get("/:id", authMiddleware, getSingleOrder);

// Admin routes
router.get("/", authMiddleware, getAllOrders);
router.patch("/:id/status", authMiddleware, updateOrderStatus);

module.exports = router;
