import { User } from "../Models/user.models.js";
import { Otp } from "../Models/otp.models.js";

import { sendOTPInternal } from "../utils/sendOtp.js";

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { sendEmail } from "../utils/sendEmail.js";
// local database for server->

// const database = [];
// const otpDatabase=[];

// functions for checking validation

const isRequired = (...fields) => fields.every(Boolean);

const isValidName = (name) => name.trim().length >= 3;

const isValidPassword = (password) => password.length >= 6;

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,3}$/.test(email);

const isValidMobile = (mobile) => /^[6-9]\d{9}$/.test(mobile);

const isOtpEqual = (otpRecord, otp) => {
  // console.log(user.otp,otp);
  return otpRecord.otp === otp ? true : false;
};

// ---------------- TOKEN GENERATORS ----------------

const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, phoneNo: user.phoneNo, role: user.role },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.ACCESS_TOKEN_EXPIRE },
  );
};

const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_REFRESH_SECRET,
    {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRE,
    },
  );
};

export const home = (req, res) => {
  res.status(200).json({
    message: "Welcome to the official website",
  });
};

export const signUp = async (req, res) => {
  // extract data from the request object body->
  //console.log(req.body);
  try {
    const { username, email, password, phoneNo } = req.body;

    // empty value check ->
    if (!isRequired(username, email, password, phoneNo)) {
      return res.status(400).json({
        message: "all fields are required",
      });
    }

    // validate name here->
    if (!isValidName(username)) {
      return res.status(400).json({
        message: "name should be at least 3 characters",
      });
    }

    // validate email here ->
    if (!isValidEmail(email)) {
      return res.status(400).json({
        message: "email should be valid",
      });
    }

    // validate password here ->
    if (!isValidPassword(password)) {
      return res.status(400).json({
        message: "password should be at least 6 characters",
      });
    }

    // validate mobileNo here ->
    if (!isValidMobile(phoneNo)) {
      return res.status(400).json({
        message: "enter a valid 10 digit mobile number",
      });
    }

    // check for already existing email and phone number ->

    const existingUser = await User.findOne({
      $or: [{ email }, { phoneNo }],
    });

    if (existingUser) {
      return res.status(409).json({ message: "User already exists" });
    }

    //const user = { username, email, mobileNo, password};
    // database.push(user);

    // const newUser = new User({ username, email, phoneNo, password });
    // await newUser.save();

    // 🔐 Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // creating user
    const user = await User.create({
      username,
      email,
      phoneNo,
      password: hashedPassword,
      role: "user", // default
      isVerified: false, // default
    });

    // // ----------------  AUTO LOGIN PART after signup ----------------

    // // Generate tokens
    // const accessToken = generateAccessToken(user);
    // const refreshToken = generateRefreshToken(user);

    // // Save refresh token in DB
    // user.refreshToken = refreshToken;
    // await user.save();

    // // Set cookie
    // res.cookie("refreshToken", refreshToken, {
    //   httpOnly: true,
    //   secure: false, // true in production
    //   sameSite: "strict",
    //   maxAge: 7 * 24 * 60 * 60 * 1000,
    // });

    // // Remove sensitive data
    // const userData = {
    //   id: user._id,
    //   email: user.email,
    //   phoneNo: user.phoneNo,
    //   role: user.role,
    // };

    // // ---------------- RESPONSE ----------------
    // return res.status(201).json({
    //   message: "Signup successful",
    //   user: userData,
    //   accessToken,
    // });

    // verify email by sending otp ->

    // 🔥 SEND OTP
    await sendOTPInternal(email, "email", "emailVerification");

    return res.status(201).json({
      message: "Signup successful, please verify OTP",
    });
  } catch (error) {
    console.error("Error during sign-up:", error);
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    // extract values->
    const { email, password } = req.body;

    // check validation->

    // empty value check ->
    if (!isRequired(email, password)) {
      return res.status(400).json({
        message: "all fields are required",
      });
    }

    // // valid email check ->
    // if (!isValidEmail(email)) {
    //   return res.json({
    //     message: "email should be valid",
    //   });
    // }

    // find user if already registered with unique phoneNo ->
    // validate email here ->
    if (!isValidEmail(email)) {
      return res.status(400).json({
        message: "email should be valid",
      });
    }

    // valid password check ->
    if (!isValidPassword(password)) {
      return res.status(400).json({
        message: "password should be at least 6 characters",
      });
    }

    // find user if already registered with unique phone no. ->
    const user = await User.findOne({ email });

    // check user found or not ->
    if (!user) {
      return res.status(404).json({
        message: "user not found",
      });
    }

    if (!user.isVerified) {
      await sendOTPInternal(email, "email", "emailVerification");
      return res.status(403).json({
        message: "Please verify your account first",
      });
    }

    // 🔐 Compare hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // 🎟️ Generate Tokens
    const accessToken = generateAccessToken(user);
    // console.log("Generated Access Token:", accessToken); // Debugging log
    const refreshToken = generateRefreshToken(user);
    // console.log("Generated Refresh Token:", refreshToken); // Debugging log

    // save refreshtoken in database -->
    user.refreshToken = refreshToken;
    await user.save();

    // 🍪 Send refresh token in httpOnly cookie
    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false, // true in production
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    // 🍪 Set Access Token Cookie
    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false, // true in production (HTTPS)
      sameSite: "strict",
      maxAge: 15 * 60 * 1000, // 15 min
    });

    // now since all things matched provide login ->
    return res.status(200).json({
      message: "User Logged in Successfully",
      user: {
        id: user._id,
        email: user.email,
        phoneNo: user.phoneNo,
        role: user.role,
        name: user.username,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.error("Error during login:", error);
    res.status(500).json({ message: error.message });
  }
};

// ---------------- REFRESH TOKEN ----------------

export const refreshToken = async (req, res) => {
  try {
    const oldToken = req.cookies.refreshToken;

    if (!oldToken) {
      return res.status(401).json({ message: "No refresh token" });
    }

    const decoded = jwt.verify(oldToken, process.env.JWT_REFRESH_SECRET);

    const user = await User.findById(decoded.id);

    if (!user || user.refreshToken !== oldToken) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    // 🔄 ROTATE refresh token
    const newRefreshToken = generateRefreshToken(user);
    const newAccessToken = generateAccessToken(user);

    user.refreshToken = newRefreshToken;
    await user.save();

    // 🍪 Update cookie
    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000, // MUST ADD
    });

    // 🍪 Set Access Token Cookie
    res.cookie("accessToken", newAccessToken, {
      httpOnly: true,
      secure: false, // true in production (HTTPS)
      sameSite: "strict",
      maxAge: 15 * 60 * 1000, // 15 min
    });

    return res.status(200).json({
      message: "Token refreshed",
    });
  } catch (error) {
    res.clearCookie("refreshToken");

    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Refresh token expired",
      });
    }

    return res.status(401).json({
      message: "Invalid refresh token",
    });
  }
};

// ---------------- LOGOUT ----------------

export const logout = async (req, res) => {
  try {
    const token = req.cookies.refreshToken;
    // console.log("Logout Refresh Token:", token); // Debugging log

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
      const user = await User.findById(decoded?.id);
      // console.log("user", user); // Debugging log

      if (user) {
        user.refreshToken = null;
        await user.save();
      }
    }

    res.clearCookie("refreshToken");
    res.clearCookie("accessToken");
    return res.status(200).json({
      message: "Logged out successfully",
    });
  } catch (error) {
    console.error("Error during logout:", error);
    res.status(500).json({ message: error.message });
  }
};

export const getAllUser = async (req, res) => {
  try {
    const allUsers = await User.find({ role: "user" }).select("-password -refreshToken");

    if (allUsers.length === 0) {
      return res.status(404).json({
        message: "not any single user registered yet",
      });
    }

    return res.status(200).json({
      message: "all user data fetched successfully",
      users: allUsers,
    });
  } catch (error) {
    console.error("Error fetching users:", error);
    res.status(500).json({ message: error.message });
  }
};



export const sendOTP = async (req, res) => {
  const { sendBy, sendType, sendFor } = req.body;

  // empty value check ->
  if (!isRequired(sendBy, sendType, sendFor)) {
    return res.status(400).json({
      message: "all fields required",
    });
  }

  // find user if already registered with unique email ->

  let user;

  if (sendType === "email") {
    if (!isValidEmail(sendBy)) {
      return res.status(400).json({ message: "Invalid email format" });
    }

    user = await User.findOne({ email: sendBy });
  } else if (sendType === "mobile") {
    if (!isValidMobile(sendBy)) {
      return res.status(400).json({ message: "Invalid mobile number" });
    }

    user = await User.findOne({ phoneNo: sendBy });
  } else {
    return res.status(400).json({ message: "Invalid sendType" });
  }

  // check user found or not ->
  if (!user) {
    return res.status(404).json({
      message: "user not found",
    });
  }

  // const otp = Math.floor(100000 + Math.random() * 900000).toString();

  //  //  Hash OTP
  // const hashedOtp = await bcrypt.hash(otp, 10);

  // const expiredAt = new Date(Date.now() + 5 * 60 * 1000);

  // await Otp.deleteMany({ sendBy, sendType, sendFor });

  // await Otp.create({
  //   sendBy,
  //   sendType,
  //   sendFor,
  //   otp : hashedOtp,
  //   expiredAt,
  // });

  if (sendFor === "emailVerification" && user.isVerified) {
    return res.status(400).json({
      message: "User already verified",
    });
  }

  await sendOTPInternal(sendBy, sendType, sendFor);
  return res.status(200).json({
    message: "Otp sent successfully",
    // data: otp,
  });
};

// export const verifyOTP = (req, res) => {

//   const { otp,email } = req.body;

//   // empty value check ->
//   if (!isRequired(email, otp)) {
//     return res.json({
//       message: "all fields required",
//     });
//   }

//   // find user if already registered with unique email ->
//   const user = otpDatabase.find((u) => u.email === email);

//   if(!user){
//     return res.json({
//       mesaage:"user email is invalid,we haven't send otp to this email yet "
//     })
//   }

//   if (isOtpEqual(user,otp)===false) {
//     return res.json({
//       message: "you have enter an invalid otp,please enter valid otp",
//     });
//   }

//   return res.json({
//     message: "your otp is valid and you can perform next operation",
//   });
// };

export const verifyOTP = async (req, res) => {
  const { sendBy, sendType, sendFor, otp } = req.body;
  console.log("Verify OTP Request:", req.body); // Debugging log

  //  Required fields check
  if (!isRequired(sendBy, sendType, sendFor, otp)) {
    return res.status(400).json({ message: "All fields required" });
  }

  //  Validate sendBy based on sendType
  if (sendType === "email" && !isValidEmail(sendBy)) {
    return res.status(400).json({ message: "Invalid email" });
  }

  if (sendType === "mobile" && !isValidMobile(sendBy)) {
    return res.status(400).json({ message: "Invalid mobile number" });
  }

  // Find OTP record
  const otpRecord = await Otp.findOne({
    sendBy,
    sendType,
    sendFor,
  });
  console.log("OTP Record Found:", otpRecord); // Debugging log

  if (!otpRecord) {
    return res.status(404).json({ message: "OTP not found or already used" });
  }

  // Check expiry
  if (otpRecord.expiredAt < new Date()) {
    await Otp.deleteOne({ _id: otpRecord._id });
    return res.status(400).json({ message: "OTP expired" });
  }

  // 🔐 Compare hashed OTP
  // const isMatch = await bcrypt.compare(otp.toString(), otpRecord.otp);

  // if (!isMatch) {
  //   return res.status(400).json({ message: "Invalid OTP" });
  // }

  if (!isOtpEqual(otpRecord, otp.toString())) {
    return res.status(400).json({ message: "Invalid OTP" });
  }

  // Ensure user exists
  let user;
  if (sendType === "email") {
    user = await User.findOne({ email: sendBy });
  } else {
    user = await User.findOne({ phoneNo: sendBy });
  }

  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  // 🔥 HANDLE BASED ON PURPOSE
  if (sendFor === "emailVerification") {
    user.isVerified = true;

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    user.refreshToken = refreshToken;
    await user.save();

    res.cookie("refreshToken", refreshToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.cookie("accessToken", accessToken, {
      httpOnly: true,
      secure: false,
      sameSite: "strict",
      maxAge: 15 * 60 * 1000,
    });

    await Otp.deleteOne({ _id: otpRecord._id });

    return res.status(200).json({
      message: "Email verified successfully",
      user: {
        id: user._id,
        email: user.email,
        phoneNo: user.phoneNo,
        role: user.role,
      },
    });
  }

  // 👉 Forgot password case
  if (sendFor === "forgotPassword") {
    // await Otp.deleteOne({ _id: otpRecord._id });

    otpRecord.isVerified = true;
    await otpRecord.save();

    return res.status(200).json({
      message: "OTP verified, you can reset password now",
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { sendBy, sendType, newPassword } = req.body;

    // 🔹 1. Validate input
    if (!isRequired(sendBy, sendType, newPassword)) {
      return res.status(400).json({
        message: "All fields required",
      });
    }

    if (sendType === "email" && !isValidEmail(sendBy)) {
      return res.status(400).json({ message: "Invalid email" });
    }

    if (sendType === "mobile" && !isValidMobile(sendBy)) {
      return res.status(400).json({ message: "Invalid mobile number" });
    }

    if (!isValidPassword(newPassword)) {
      return res.status(400).json({
        message: "Password must be at least 6 characters",
      });
    }

    // 🔹 2. Find user
    let user;
    if (sendType === "email") {
      user = await User.findOne({ email: sendBy });
    } else {
      user = await User.findOne({ phoneNo: sendBy });
    }

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // 🔹 3. Check OTP verification
    const otpRecord = await Otp.findOne({
      sendBy,
      sendType,
      sendFor: "forgotPassword",
    });

    if (!otpRecord || !otpRecord.isVerified) {
      return res.status(403).json({
        message: "Please verify OTP before resetting password",
      });
    }

    // 🔹 4. Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;

    // 🔥 OPTIONAL (recommended): logout all sessions
    user.refreshToken = null;

    await user.save();

    // 🔹 5. Delete OTP after use
    await Otp.deleteOne({ _id: otpRecord._id });

    return res.status(200).json({
      message: "Password reset successful. Please login again.",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({
      message: "Something went wrong",
    });
  }
};

export const getProfile = async (req, res) => {
  try {
    const { id } = req.user;
    const user = await User.findById(id).select("-password -refreshToken");
    console.log("Fetched User Profile:", user); // Debugging log

    if (!user) {
      return res.status(404).json({
        message: "user not found",
      });
    }
    return res.status(200).json({
      message: "user profile data fetched successfully",
      user: {
        id: user._id,
        email: user.email,
        phoneNo: user.phoneNo,
        role: user.role,
        name: user.username,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    console.error("Error fetching profile:", error);
    return res.status(500).json({
      message: "Something went wrong",
      error: error.message,
    });
  }
};

export const editProfile = async (req, res) => {
  try {
    const { id } = req.user;
    const { name, phoneNo, email, profileImage } = req.body;

    if (!isRequired(profileImage, id, name, email, phoneNo)) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    if (!isValidEmail(email)) {
      return res.status(400).json({
        message: "email should be valid",
      });
    }

    if (!isValidMobile(phoneNo)) {
      return res.status(400).json({
        message: "enter a valid 10 digit mobile number",
      });
    }

    if (!isValidName(name)) {
      return res.status(400).json({
        message: "name should be at least 3 characters",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "user not found",
      });
    }

    user.profileImage = profileImage;
    user.username = name;
    user.email = email;
    user.phoneNo = phoneNo;
    await user.save();

    return res.status(200).json({
      message: "Profile updated successfully",
      user: {
        id: user._id,
        email: user.email,
        phoneNo: user.phoneNo,
        role: user.role,
        name: user.username,
        profileImage: user.profileImage,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: "Something went wrong",
      error: error.message,
    });
  }
};
