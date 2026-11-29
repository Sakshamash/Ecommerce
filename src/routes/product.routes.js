const express=require("express");

const { createProduct, getAllProducts, updateProduct, deleteProduct, getProductById } = require("../controllers/product.controller");
const authMiddleware = require("../middleware/auth.middleware");
const adminMiddleware = require("../middleware/adminMiddleware");
const upload = require("../middleware/multer");
const router=express.Router();

router.post("/",authMiddleware,adminMiddleware,upload.single("thumbnail"),createProduct)
router.get("/",authMiddleware,adminMiddleware,getAllProducts)
router.get("/:id",authMiddleware,adminMiddleware,getProductById)
router.put("/:id",authMiddleware,adminMiddleware,upload.single("thumbnail"),updateProduct)
router.delete("/:id",authMiddleware,adminMiddleware,deleteProduct)

module.exports=router