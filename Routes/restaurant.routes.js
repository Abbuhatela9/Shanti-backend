import express from "express";
import {
  createRestaurant,
  getAllRestaurants,
  getRestaurantById,
  updateRestaurant,
  deleteRestaurant,
} from "../Controllers/restaurant.controller.js";

import { verifyAccessToken } from "../Middlewares/auth.middleware.js";

const router = express.Router();

// 🔥 PUBLIC ROUTES
router.get("/", getAllRestaurants);           // Get all restaurants (with filters)
router.get("/:id", getRestaurantById);        // Get single restaurant

// 🔐 PROTECTED ROUTES (Login required)
// router.use(verifyAccessToken); // All routes below require authentication

// 🔥 ADMIN ROUTES
router.post("/", verifyAccessToken, createRestaurant);           // Create restaurant
router.put("/:id", verifyAccessToken, updateRestaurant);         // Update restaurant
router.delete("/:id", verifyAccessToken, deleteRestaurant);      // Delete restaurant

export default router;