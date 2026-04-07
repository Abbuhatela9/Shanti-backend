
// ✅ Single Image Upload
export const uploadSingleImage = (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "No file uploaded",
      });
    }

    res.status(200).json({
      success: true,
      message: "Image uploaded successfully",
      url: req.file.path, // ✅ Cloudinary URL
      public_id: req.file.filename, // useful for delete
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ✅ Multiple Images Upload
export const uploadMultipleImages = (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: "No files uploaded",
      });
    }

    const urls = req.files.map((file) => ({
      url: file.path,
      public_id: file.filename,
    }));

    res.status(200).json({
      success: true,
      message: "Images uploaded successfully",
      data: urls,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



// // Single Image Upload
// export const uploadSingleImage = (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({
//         success: false,
//         message: "No file uploaded",
//       });
//     }

//     // Build full URL
//     const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

//     res.status(200).json({
//       success: true,
//       message: "Image uploaded successfully",
//       url: fileUrl,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };

// // Multiple Image Upload
// export const uploadMultipleImages = (req, res) => {
//   try {
//     if (!req.files || req.files.length === 0) {
//       return res.status(400).json({
//         success: false,
//         message: "No files uploaded",
//       });
//     }

//     // Map all files to URLs
//     const fileUrls = req.files.map(
//       (file) =>
//         `${req.protocol}://${req.get("host")}/uploads/${file.filename}`
//     );

//     res.status(200).json({
//       success: true,
//       message: "Images uploaded successfully",
//       urls: fileUrls,
//     });
//   } catch (error) {
//     res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// };