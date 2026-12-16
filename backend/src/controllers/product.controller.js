const { product: Product } = require("../models/product.model");
const { category: Category } = require("../models/product.model"); // Update path if needed
const cloudinary = require("../config/uploader"); 


const uploadToCloudinary = async (file) => {
  const b64 = Buffer.from(file.buffer).toString("base64");
  const dataURI = `data:${file.mimetype};base64,${b64}`;
  const result = await cloudinary.uploader.upload(dataURI, {
    folder: "products", // Stores all product thumbnails in a 'products' folder
  });
  return result.secure_url;
};


const createProduct = async (req, res) => {
  try {
    const { category, name, description, price, isActive } = req.body;

      let thumbnailUrl = req.body.thumbnail || ""; // Fallback if URL string is passed directly

    if (req.file) {
      thumbnailUrl = await uploadToCloudinary(req.file);
    }


    // Optional: Verify the category exists
    const existingCategory = await Category.findById(category);
    if (!existingCategory) {
      return res.status(404).json({ message: "Category not found" });
    }

    const newProduct = await Product.create({
      category,
      name,
      slug: name.toLowerCase().replace(/ /g, "-"),
      description,
      price,
      thumbnail: thumbnailUrl,
      isActive,
    });

    res.status(201).json({ message: "Product created successfully", product: newProduct });
  } catch (error) {
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};

const getAllProducts = async (req, res) => {
  try {


    const {keyword,category,minprice,maxprice,sort,page,limit} = req.query;

    let queryObject={};

     if(keyword){
      queryObject.name={$regex:keyword,$options:"i"}
     }
     if(category){
      if (mongoose.Types.ObjectId.isValid(category)) {
        queryObject.category = category;
      }
      else {
        // Look up the Category by name (case-insensitive) or slug
        const foundCategory = await Category.findOne({
          $or: [
            { name: { $regex: `^${category}$`, $options: "i" } },
            { slug: category.toLowerCase() },
          ],
        });
       // If the category doesn't exist in DB, return an empty result cleanly
        if (!foundCategory) {
          return res.status(200).json({ products: [], total: 0, totalPages: 1 });
        }

        queryObject.category = foundCategory._id;
      }
    }

     if (minprice || maxprice) {
      queryObject.price = {};
      if (minprice) queryObject.price.$gte = Number(minprice); // Greater than or equal
      if (maxprice) queryObject.price.$lte = Number(maxprice); // Less than or equal
    }

    const products = await Product.find(queryObject);

    if (sort) {
      const sortOrder = sort === "newest" ? 1 : -1;
      products.sort((a, b) => (a.price - b.price) * sortOrder);
    }
      const pageNumber = Number(page) || 1;
    const limitNumber = Number(limit) || 10;
    const skip = (pageNumber - 1) * limitNumber;

    const paginatedProducts = products.slice(skip, skip + limitNumber);
    res.status(200).json({ products: paginatedProducts, total: products.length });
  } catch (error) {
    res.status(500).json({ message: "Internal server error",error: error.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    // Fixed variable name from 'product' to 'foundProduct'
    const foundProduct = await Product.findById(id).populate("category", "name slug");
    if (!foundProduct) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json({ product: foundProduct });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { category, name, description, price, isActive } = req.body;

      let thumbnailUrl = req.body.thumbnail;
    if (req.file) {
      thumbnailUrl = await uploadToCloudinary(req.file);
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      {
        category,
        name,
        ...(name && { slug: name.toLowerCase().replace(/ /g, "-") }), // Updates slug if name changes
        description,
        price,
        thumbnail: thumbnailUrl,
        isActive,
      },
      { new: true }
    );

    if (!updatedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({ message: "Product updated successfully", product: updatedProduct });
  } catch (error) {
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedProduct = await Product.findByIdAndDelete(id);

    if (!deletedProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.status(200).json({ message: "Product deleted successfully", product: deletedProduct });
  } catch (error) {
    console.error("Delete product error:", error); // 👈 Add this line
    res.status(500).json({ message: "Internal server error", error: error.message });
  }
};


module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
};
