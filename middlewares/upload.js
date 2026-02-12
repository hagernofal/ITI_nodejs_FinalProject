const multer = require("multer");
const storage = multer.memoryStorage();

const createFilter = (types) => {
  return (req, file, cb) => {
    if (types.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(`Invalid file type. Allowed types: ${types.join(", ")}`), false);
    }
  };
};

//Profile picture
const uploadProfile = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: createFilter([
    "image/jpeg",
    "image/png"
  ])
}).single("image");

//Post images
const uploadPostImages = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: createFilter([
    "image/jpeg",
    "image/png",
    "image/webp"
  ])
}).array("images", 5);

//middleware for multer
const multerErrorHandler = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ message: err.message });
  } else if (err) {
    return res.status(400).json({ message: err.message });
  }
  next();
};

module.exports = {
  uploadProfile,
  uploadPostImages,
  multerErrorHandler
};
