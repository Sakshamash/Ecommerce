const  razorpay = require("../config/razorpay");
const crypto = require("crypto")
const Order = require("../models/order.model");
const {product:Product}=require("../models/product.model")


const PAYMENT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes

 const createOrder=async(req,res)=>{
try{
    const {orderId} = req.body;
    const razorpay_payment_id=12312312

    if(!orderId){
        return res.status(400).json({message:"orderId is required"})
    }
    const order=await Order.findById(orderId);

    if(!order){
        return res.status(404).json({message:"Order not found"})
    }

    if(order.paymentStatus==="paid"){
        return res.status(400).json({message:"Order is already paid"})
    }
    
    const totalAmountinPaise=Math.round(order.totalPrice*100);

        // 3. Create the order on Razorpay
    const options = {
      amount: totalAmountinPaise,
      currency:'INR',
      receipt: order._id.toString(), // Max 40 characters
    };

      const razorpayOrder = await razorpay.orders.create(options);


// 4. Save the Razorpay order ID in your Order document
        order.razorpayOrderId = razorpayOrder.id;
        razorpay_payment_id
    await order.save();

    res.status(200).json({
         razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
    });

} catch(error){
    return res.status(500).json({
        message:"Failed to create order",
        error:error.message
    })
}
 }


 const verifyPayment=async(req,res)=>{
    try{
         const {   razorpay_order_id,razorpay_payment_id,razorpay_signature} = req.body; 
          if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: "Missing payment verification details" });
    }

      const order = await Order.findOne({ razorpayOrderId: razorpay_order_id });
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

     // Prevent duplicate verification / double stock deduction
    if (order.paymentStatus === "paid") {
      return res.status(200).json({ message: "Payment already verified", order });
    }

        // 2. Generate expected signature using HMAC SHA256 on "orderId|paymentId"
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest("hex");

    console.log("SIGNATURE:", expectedSignature)



      // 3. Compare signatures safely
    const isAuthentic = expectedSignature === razorpay_signature;

     
     if (isAuthentic) {
      // VALID SIGNATURE: Update order & save payment ID
      order.paymentStatus = "paid";
      order.orderStatus = "paid";
      order.razorpayPaymentId = razorpay_payment_id;
      await order.save();

        // 4. Reduce product stock now that payment is confirmed
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: -item.quantity }, // Adjust 'stock' to match your Product schema field
        });
      }

      return res.status(200).json({
        success: true,
        message: "Payment verified and stock updated",
        order,
          })
        }else {
      // INVALID SIGNATURE: Reject request and mark payment as failed
      order.paymentStatus = "failed";
      await order.save();

      return res.status(400).json({
        success: false,
        error: "Invalid payment signature. Verification failed.",
      });
    }}
catch (error) {
    console.error("Payment Verification Error:", error);
    res.status(500).json({ error: "Internal server error during verification" });
    }
 }

 // 3. Handle Frontend Payment Failure / Dismissal
const handlePaymentFailure = async (req, res) => {
  try {
    const { orderId } = req.body;
    const order = await Order.findById(orderId);

    if (!order || order.orderStatus !== "pending") {
      return res.status(400).json({ message: "Order cannot be updated" });
    }

    // Mark payment as failed, but leave orderStatus "pending" for retry
    order.paymentStatus = "failed";
    await order.save();

    res.status(200).json({
      message: "Payment failed/cancelled. Order remains pending for retry.",
      order,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to update payment status", error: error.message });
  }
  };

// 4. Admin Refund API
const refundOrder = async (req, res) => {
  try {
    const { orderId } = req.params;
    const { reason, restock = true } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.paymentStatus !== "paid" || !order.razorpayPaymentId) {
      return res.status(400).json({ message: "Only paid Razorpay orders can be refunded" });
    }

    // Trigger refund via Razorpay SDK
    const refund = await razorpay.payments.refund(order.razorpayPaymentId, {
      amount: Math.round(order.totalPrice * 100), // Full refund in paise
      speed: "normal",
      notes: {
        orderId: order._id.toString(),
        reason: reason || "Admin initiated refund",
      },
    });

    // Update order statuses
    order.paymentStatus = "refunded";
    order.orderStatus = "refunded";
    order.razorpayRefundId = refund.id;
    await order.save();

    // Restore stock since stock was deducted in verifyPayment
    if (restock) {
      for (const item of order.items) {
        await Product.findByIdAndUpdate(item.productId, {
          $inc: { stock: item.quantity },
        });
      }
    }

    res.status(200).json({
      success: true,
      message: "Refund initiated and order updated",
      refundId: refund.id,
      order,
    });
  } catch (error) {
    console.error("Refund Error:", error);
    res.status(500).json({
      message: "Refund failed",
      error: error.error?.description || error.message,
    });
  }
};

module.exports = {
  createOrder,
  verifyPayment,
  handlePaymentFailure,
  refundOrder,
};
