import express from "express";
import upload from "../Config/multer.config.js";
import {
  uploadSingleImage,
  uploadMultipleImages,
} from "../Controllers/upload.controller.js";

const router = express.Router();

// ✅ Single Image Upload
router.post("/single", upload.single("image"), uploadSingleImage);

// ✅ Multiple Image Upload
router.post("/multiple", upload.array("images", 5), uploadMultipleImages);

export default router;