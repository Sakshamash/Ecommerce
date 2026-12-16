const {category}=require('../models/product.model');

const createCategory=async(req,res)=>{
    try{
        const {name,slug}=req.body;
        const newCategory=await category.create({
            name,
            slug
        });
        res.status(201).json({message:"Category created successfully",category:newCategory})
    
    }catch(error){
        res.status(500).json({message:"Internal server error",error:error.message})
    }
}

const getAllCategories=async(req,res)=>{
    try{
        const categories=await category.find().sort({createdAt:-1});
        res.status(200).json({categories})
    }catch(error){
        res.status(500).json({message:"Internal server error"})
    }
}

const getCategoryById=async(req,res)=>{
    try{
        const {id}=req.params;
        const category=await category.findById(id);
        if(!category){
            return res.status(404).json({message:"Category not found"})
        }
        res.status(200).json({category})
    }catch(error){
        res.status(500).json({message:"Internal server error"})
    }
}

const updateCategory=async(req,res)=>{  

    try{
        const {id}=req.params;
        const {name}=req.body;
        const updatedCategory=await category.findByIdAndUpdate(id,{name},{new:true});
        if(!updatedCategory){
            return res.status(404).json({message:"Category not found"})
        }
        res.status(200).json({category:updatedCategory})
    }catch(error){
        res.status(500).json({message:"Internal server error"})
    }
}

const deleteCategory=async(req,res)=>{
    try{
        const {id}=req.params;  
        const deletedCategory=await category.findByIdAndDelete(id);
        if(!deletedCategory){
            return res.status(404).json({message:"Category not found"})
        }
        res.status(200).json({message:"Category deleted successfully"})
    }catch(error){
        res.status(500).json({message:"Internal server error"})
    }
}

module.exports={
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
}
