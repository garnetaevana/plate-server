import express from "express";
import multer from "multer";
import cors from "cors";
import fs from "fs";
import Tesseract from "tesseract.js";

const app = express();
app.use(cors());
app.use(express.json());

// Folder uploads
const uploadFolder = "uploads";
if (!fs.existsSync(uploadFolder)) fs.mkdirSync(uploadFolder);

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadFolder),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname)
});
const upload = multer({ storage });

// ==================== OCR API ====================
app.post("/readnumberplate", upload.single("image"), async (req, res) => {
  try {
    const filePath = req.file.path;

    console.log("📸 Image received:", filePath);

    const result = await Tesseract.recognize(filePath, "eng");

    let plate = result.data.text.replace(/\s+/g, "").toUpperCase();

    // fallback
    if (!plate || plate.length < 4) plate = "UNKNOWN";

    res.json({
      status: "success",
      plate: plate,
      image_url: `https://${req.headers.host}/${filePath}`
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: err.toString() });
  }
});

// Serving uploaded images
app.use("/uploads", express.static("uploads"));

app.get("/", (req, res) => {
  res.send("Plate Recognition Server Running ✔");
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log("🚀 Server running on port", PORT));
