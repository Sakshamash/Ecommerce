const express=require("express");

const router=express.Router();

const { addToCart, getCart, removeFromCart, updateCart, clearCart } = require("../controllers/cart.controller");
const authMiddleware = require("../middleware/auth.middleware");
const adminMiddleware = require("../middleware/adminMiddleware");

router.get("/", authMiddleware,getCart);
router.post("/", authMiddleware, addToCart);
router.put("/:productId", authMiddleware, updateCart);
router.delete("/:productId", authMiddleware, removeFromCart);
router.delete("/clear", authMiddleware, clearCart);


module.exports=router;