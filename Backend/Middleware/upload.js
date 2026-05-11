const multer = require("multer");
const path = require("path");
const fs = require("fs");

const uploadPath = "uploads/";

if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath);
}

const storage = multer.diskStorage({

  destination: (req, file, cb) => {
    cb(null, uploadPath);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() + "-" + Math.round(Math.random() * 1e9) +
      path.extname(file.originalname);

    cb(null, uniqueName);
  }

});

const fileFilter = (req, file, cb) => {

  const allowedTypes = /jpeg|jpg|png|webp|pdf/;

  const ext = allowedTypes.test(
    path.extname(file.originalname).toLowerCase()
  );

  const mime =
    file.mimetype === "application/pdf" ||
    file.mimetype.startsWith("image/");

  if (ext && mime) {
    cb(null, true);
  } else {
    cb(new Error("Only images & PDF allowed"));
  }

};

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter
});

module.exports = upload;