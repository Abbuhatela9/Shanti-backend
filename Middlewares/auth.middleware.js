import jwt from "jsonwebtoken";
import {User} from "../Models/user.models.js";

export const verifyAccessToken = async (req, res, next) => {
  try {
    // const authHeader = req.headers.authorization;
    // console.log("Authorization Header:", authHeader); // Debugging log

    //  // ✅ Check header exists + Bearer format
    // if (!authHeader || !authHeader.startsWith("Bearer ")) {
    //   return res.status(401).json({ message: "No valid token provided" });
    // }

    // const token = authHeader.split(" ")[1];
    // // console.log("Extracted Token:", token); // Debugging log
    // if (!token) {
    //   return res.status(401).json({ message: "Malformed token" });
    // }

    // ✅ Check cookie for  access token above code was for header when we were sending token in header but now we are sending token in cookie so we need to check cookie for access token
    const token = req.cookies.accessToken;
    if (!token) {
      return res.status(401).json({ message: "No token provided" });
    }
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
    // console.log("Decoded Token:", decoded); // Debugging log

    const user = await User.findById(decoded.id).select("-password -refreshToken");

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }


    req.user = user; // Attach user to request object for use in subsequent middleware or route handlers
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Token expired" });
    }
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};
