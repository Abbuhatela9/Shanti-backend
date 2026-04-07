import express from "express";
import userRoutes from "./Routes/user.routes.js"
import uploadRoutes from "./Routes/upload.routes.js"
import connectDB from "./Config/db.js";
import cors from "cors";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";
import { User } from "./Models/user.models.js";
import restaurantRoutes from "./Routes/restaurant.routes.js";

import dotenv from "dotenv";
dotenv.config();

const app=express();

app.use(cors({
  origin: "http://localhost:5173",
  credentials: true
}));
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({extended:true}))

// 🔥 Static files
app.use("/uploads", express.static("uploads"));

// 🔹 Routes
app.use("/api/v1/user", userRoutes);
app.use("/api/v1/restaurant", restaurantRoutes);
app.use("/api/v1/upload", uploadRoutes);

// 🔹 Start server function
const startServer = async () => {
  try {
    //  Use your connectDB function
    await connectDB();

    //  Create admin if not exists
    const existingAdmin = await User.findOne({
      email: process.env.ADMIN_EMAIL,
    });

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash(
        process.env.ADMIN_PASSWORD,
        10
      );

      await User.create({
        username: "Admin",
        email: process.env.ADMIN_EMAIL,
        phoneNo: process.env.ADMIN_PHONE,
        password: hashedPassword,
        role: "admin",
      });

      console.log("Default admin created");
    }

    // Start server ONLY ONCE
    app.listen(process.env.PORT, () => {
      console.log(` Server running on port ${process.env.PORT}`);
    });

  } catch (error) {
    console.error(" Server Error:", error);
  }
};

// Call the startServer function to initialize everything
startServer();
