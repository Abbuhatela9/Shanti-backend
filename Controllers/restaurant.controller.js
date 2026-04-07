import { Restaurant } from "../models/restaurant.models.js";

// 🔥 Utility: Check restaurant open status
const isRestaurantOpen = (restaurant) => {
  const now = new Date();

  const currentDay = now.toLocaleString("en-US", { weekday: "short" });
  const currentTime = now.toTimeString().slice(0, 5); // "HH:MM"

  if (!restaurant.daysOpen.includes(currentDay)) return false;

  return (
    currentTime >= restaurant.openingHours.open &&
    currentTime <= restaurant.openingHours.close
  );
};

// 🔥 CREATE RESTAURANT (ADMIN)
export const createRestaurant = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const {
      name,
      description,
      cuisine,
      address,
      city,
      deliveryTime,
      openingHours,
      daysOpen,
      image,
    } = req.body;

    // ✅ Validation
    if (
      !name ||
      !description ||
      !cuisine ||
      !address ||
      !city ||
      !deliveryTime ||
      !openingHours?.open ||
      !openingHours?.close
    ) {
      return res.status(400).json({
        message: "All required fields must be provided",
      });
    }

    const restaurant = await Restaurant.create({
      name,
      description,
      cuisine,
      address,
      city,
      deliveryTime,
      openingHours,
      daysOpen,
      image,
      createdBy: req.user.id,
    });

    return res.status(201).json({
      message: "Restaurant created successfully",
      restaurant,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🔥 GET ALL RESTAURANTS (SEARCH + FILTER)
export const getAllRestaurants = async (req, res) => {
  try {
    const { city, cuisine, search } = req.query;

    let filter = {};

    if (city) filter.city = city;

    if (cuisine) {
      filter.cuisine = { $in: [cuisine] };
    }

    if (search) {
      filter.name = { $regex: search, $options: "i" };
    }

    const restaurants = await Restaurant.find(filter).sort({ createdAt: -1 });

    // 🔥 Add open status dynamically
    const updatedRestaurants = restaurants.map((r) => {
      const obj = r.toObject();
      obj.isCurrentlyOpen = isRestaurantOpen(r);
      return obj;
    });

    return res.status(200).json({
      message: "Restaurants fetched successfully",
      count: updatedRestaurants.length,
      restaurants: updatedRestaurants,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🔥 GET SINGLE RESTAURANT
export const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    const result = restaurant.toObject();
    result.isCurrentlyOpen = isRestaurantOpen(restaurant);

    return res.status(200).json({
      restaurant: result,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🔥 UPDATE RESTAURANT
export const updateRestaurant = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const { id } = req.params;

    // 🔍 Validate ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        message: "Invalid restaurant ID",
      });
    }

    // 🔍 Check empty body
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        message: "No data provided for update",
      });
    }

    const restaurant = await Restaurant.findById(id);

    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

     // 🔥 Allowed fields only (SECURITY)
    const allowedFields = [
      "name",
      "description",
      "cuisine",
      "address",
      "city",
      "deliveryTime",
      "openingHours",
      "daysOpen",
      "image",
      "isOpen",
    ];

    Object.keys(req.body).forEach((key) => {
        if (!allowedFields.includes(key)) {
            delete req.body[key];
        }
    });

    // 🔄 Create safe update object (DO NOT mutate req.body)
    const updates = {};

    Object.keys(req.body).forEach((key) => {
      if (allowedFields.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    // 🔄 Apply updates
    Object.assign(restaurant, updates);

    await restaurant.save();

    return res.status(200).json({
      message: "Restaurant updated successfully",
      restaurant,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 🔥 DELETE RESTAURANT
export const deleteRestaurant = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Access denied" });
    }

    const restaurant = await Restaurant.findByIdAndDelete(req.params.id);

    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    return res.status(200).json({
      message: "Restaurant deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};