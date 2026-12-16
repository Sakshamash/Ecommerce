require("dotenv").config();
const express=require("express");
const connectDB = require("./src/config/db");
const productRoutes=require("./src/routes/product.routes");
const {notFound,errorHandler}=require("./src/middleware/error.middleware");
const authroute=require("./src/routes/auth.routes");
const categoryRoutes=require("./src/routes/category.routes");
const adminRoutes = require('./src/routes/admin.Routes.js');
const cartRoutes=require("./src/routes/cart.routes");
const orderRoutes=require("./src/routes/Order.routes");
const cors=require("cors");
const paymentRoutes=require("./src/routes/payment.routes")
const cookieParser = require("cookie-parser");
const app=express();


app.use(express.json());
const corsOptions = {
  origin: 'http://localhost:5173',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

app.use(cors(corsOptions));
app.options('/{*splat}', cors(corsOptions));
app.use(cookieParser());
connectDB();
app.use("/api/auth",authroute);
app.use('/api/admin', adminRoutes)
app.use("/api/products",productRoutes);
app.use("/api/categories",categoryRoutes);
app.use("/api/orders",orderRoutes);
app.use("/api/payment/",paymentRoutes)
app.use("/api/cart",cartRoutes);

 // Explicitly handle preflight
app.use(notFound);
app.use(errorHandler);




app.listen(process.env.PORT,()=>{
    console.log("Connected to Server on port 5000")
})