import multer from "multer";
import path from "path";
import fs from "fs";

// Create "uploads/" directory if not exists
const uploadPath = "uploads/";
if (!fs.existsSync(uploadPath)) {
  fs.mkdirSync(uploadPath, { recursive: true });
}

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadPath);
  },
  filename: function (req, file, cb) {
    const fieldName = file.fieldname.toLowerCase(); // e.g. driving, aadhaar
    const timestamp = Date.now();
    const ext = path.extname(file.originalname); // e.g. .jpg
    const filename = `${fieldName}_${timestamp}${ext}`;
    cb(null, filename);
  },
});

const upload = multer({ storage });

// Accepts any field name and files
const dynamicUploader = upload.any();

export { dynamicUploader };
