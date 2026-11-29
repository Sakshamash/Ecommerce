
const mongoose=require("mongoose")

const categorySchema=new mongoose.Schema({

    name:{
        type:String,
        required:true,
        trim:true
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
},
    {timestamps:true}

);


const productSchema=new mongoose.Schema({
    category:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"Category",
        required:true
    },
    name:{
        type:String,
        required:true,
        trim:true
    },
     slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    thumbnail: {
      type: String,
      default: "",
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const category=mongoose.model("Category",categorySchema);
const product=mongoose.model("Product",productSchema);


module.exports={category,product}