// import express from "express";

// import {signUp,login,home,getAllUser,sendOTP,verifyOTP} from "../Controllers/user.controller.js"

// const router = express.Router();



// router.get("/",home);

// router.get('/getalluser',getAllUser);

// router.post("/signup",signUp);

// router.post("/login",login);

// router.post('/sendotp',sendOTP);


// router.post('/verifyotp',verifyOTP)

// export default router;



import express from "express";

import {
  signUp,
  login,
  home,
  getAllUser,
  sendOTP,
  verifyOTP,
  refreshToken,
  logout,
  resetPassword,
  editProfile,
  getProfile,
} from "../Controllers/user.controller.js";

import { verifyAccessToken } from "../Middlewares/auth.middleware.js";
import { authorizeRoles } from "../Middlewares/role.middleware.js";
import upload from "../Config/multer.config.js";
import { errorHandler } from "../Middlewares/error.middleware.js";

const router = express.Router();

// ---------------- PUBLIC ROUTES ----------------

router.get("/", home);

router.post("/signup", signUp);
router.post("/login", login);

router.post("/send-otp", sendOTP);
router.post("/verify-otp", verifyOTP);
router.get("/profile", verifyAccessToken, getProfile);
router.put("/edit-profile",verifyAccessToken,editProfile);
router.post("/resetPassword",resetPassword);

// ---------------- AUTH ROUTES ----------------

router.post("/refresh", refreshToken);   
router.post("/logout", logout);  
       

// ---------------- PROTECTED ROUTES ----------------

router.get("/users", verifyAccessToken,authorizeRoles("admin"), getAllUser);


export default router;