import mongoose from "mongoose";

const otpSchema = new mongoose.Schema(
  {
    sendBy: {
      type: String,
      required: true,
    },
    sendType: {
      type: String,
      enum: ["email", "mobile"],
      required: true,
    },
    sendFor: {
      type: String,
      enum: ["emailVerification", "forgotPassword"],
      required: true,
    },
    otp: {
      type: String,
      required: true,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    expiredAt: {
      type: Date,
      required: true,
    },
  },
  { timestamps: true },
);

export const Otp = mongoose.model("Otp", otpSchema);
