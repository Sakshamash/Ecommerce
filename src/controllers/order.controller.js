const order=require("../models/order.model");
const cart=require("../models/cart.model");

const createOrder=async(req,res)=>{
    try{
            


    }catch(error){  
        res.status(500).json({message:"Internal server error",error:error.message})
    }
}