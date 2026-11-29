const express=require("express");
const { createCategory, getAllCategories, updateCategory, deleteCategory, getCategoryById } = require("../controllers/category.controller");
const authMiddleware = require("../middleware/auth.middleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const router=express.Router();

router.post("/",authMiddleware,adminMiddleware,createCategory);
router.get("/",getAllCategories);
router.get("/:id",getCategoryById);
router.put("/:id",authMiddleware,adminMiddleware,updateCategory);
router.delete("/:id",authMiddleware,adminMiddleware,deleteCategory);

module.exports=router;