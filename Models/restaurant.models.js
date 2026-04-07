import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    cuisine: {
      type: [String],
      required: true,
    },

    image: {
      type: String,
    },

    address: {
      type: {String},
      required: true,
    },

    city: {
      type: String,
      required: true,
      index: true, // 🔥 for search/filter
    },

    // 🔥 OPENING HOURS (PRO LEVEL)
    openingHours: {
      open: {
        type: String, // "10:00"
        required: true,
      },
      close: {
        type: String, // "23:00"
        required: true,
      },
    },

    // 🔥 DAYS OPEN
    daysOpen: {
      type: [String],
      enum: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      default: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    },

    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },

    totalRatings: {
      type: Number,
      default: 0,
    },

    deliveryTime: {
      type: Number, // minutes
      required: true,
    },

    isOpen: {
      type: Boolean,
      default: true,
    },

    // // 🔥 GEO LOCATION (ADVANCED - OPTIONAL)
    // location: {
    //   type: {
    //     type: String,
    //     enum: ["Point"],
    //   },
    //   coordinates: {
    //     type: [Number], // [lng, lat]
    //   },
    // },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

// 🔥 GEO INDEX (for nearby search)
// restaurantSchema.index({ location: "2dsphere" });

export const Restaurant = mongoose.model("Restaurant", restaurantSchema);