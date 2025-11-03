import multer from "multer";
import path from "path";

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage });

const multiFieldUploader = upload.fields([
  { name: "image", maxCount: 1 },

  { name: "vehicleImages", maxCount: 5 },
  { name: "vehicleDocuments", maxCount: 5 },
  {name : "old_lro" , maxCount : 5},

  { name: "lro", maxCount: 1 },
  { name: "invoiceDetails", maxCount: 1 },
]);

const ConcernFileUpload = upload.fields([{ name: "attachments", maxCount: 5 }]);

export { upload, multiFieldUploader, ConcernFileUpload };
