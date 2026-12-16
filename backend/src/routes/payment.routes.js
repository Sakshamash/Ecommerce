const express=require("express");
const authMiddleware=require("../middleware/auth.middleware")
const {createOrder,verifyPayment, handlePaymentFailure, refundOrder}=require("../controllers/payment.controller");
const adminMiddleware = require("../middleware/adminMiddleware");

const router=express.Router();


router.post("/createOrder",authMiddleware,createOrder);
router.post("/verify",authMiddleware,verifyPayment)
router.post("/failure", authMiddleware, handlePaymentFailure);

// Admin Refund route
router.post("/admin/orders/:orderId/refund", authMiddleware, adminMiddleware, refundOrder);




module.exports=router