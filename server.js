require("dotenv").config();
const express=require("express");
const connectDB = require("./src/config/db");
const productRoutes=require("./src/routes/product.routes");
const {notFound,errorHandler}=require("./src/middleware/error.middleware");
const authroute=require("./src/routes/auth.routes");
const categoryRoutes=require("./src/routes/category.routes");
const cartRoutes=require("./src/routes/cart.routes");
const orderRoutes=require("./src/routes/Order.routes");
const paymentRoutes=require("./src/routes/payment.routes")
const cookieParser = require("cookie-parser");
const app=express();


app.use(express.json());
app.use(cookieParser());
connectDB();
app.use("/api/auth",authroute);
app.use("/api/products",productRoutes);
app.use("/api/categories",categoryRoutes);
app.use("/api/orders",orderRoutes);
app.use("/api/payment/",paymentRoutes)

app.use("/api/cart",cartRoutes);
app.use(notFound);
app.use(errorHandler);




app.listen(process.env.PORT,()=>{
    console.log("Connected to Server on port 5000")
})