// import bcrypt from "bcryptjs";
import { Otp } from "../Models/otp.models.js";
import { sendEmail } from "./sendEmail.js";

export const sendOTPInternal = async (sendBy, sendType, sendFor) => {
  try {
    // 🔥 CLEAN OLD OTPs
    await Otp.deleteMany({
      expiredAt: { $lt: new Date() },
    });

    // this is for cooldown and retry after 30 seconds if user tries to request otp again within 30 seconds of last request
    const existing = await Otp.findOne({ sendBy, sendType, sendFor });

    if (existing && existing.createdAt.getTime() > Date.now() - 60 * 1000) {
      throw new Error("Please wait 60 seconds before requesting another OTP");
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    // console.log("Generated OTP:", otp); // For testing purposes, remove in production

    // const hashedOtp = await bcrypt.hash(otp, 10);

    const expiredAt = new Date(Date.now() + 5 * 60 * 1000);

    await Otp.deleteMany({ sendBy, sendType, sendFor });

    await Otp.create({
      sendBy,
      sendType,
      sendFor,
      // otp: hashedOtp,
      otp,
      expiredAt,
    });

    if (sendType === "email") {
      // console.log(`Sending OTP ${otp} to email ${sendBy}`); // For testing purposes, remove in production
      await sendEmail(sendBy, "Email Verification", `Your OTP is ${otp}`);
    }
  } catch (error) {
    console.error("Error in sendOTPInternal:", error);
    throw error;
  }
};
