import express from "express";
import multer from "multer";
import cors from "cors";
import fs from "fs";
import EasyOCR from "easyocr";

const app = express();
app.use(cors());
app.use(express.json());

// Folder upload
const uploadFolder = "uploads";
if (!fs.existsSync(uploadFolder)) fs.mkdirSync(uploadFolder);

// Setup multer untuk upload file
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadFolder),
  filename: (req, file, cb) =>
    cb(null, Date.now() + "-" + file.originalname)
});
const upload = multer({ storage });

// easyocr
const reader = new EasyOCR({
  languages: ["en"], // Plat nomor Indonesia cukup "en"
});

// ============================
//        API OCR
// ============================
app.post("/readnumberplate", upload.single("image"), async (req, res) => {
  try {
    const filePath = req.file.path;

    console.log("📸 Received Image:", filePath);

    const results = await reader.readText(filePath);

    let plate = "UNKNOWN";

    if (results && results.length > 0) {
      plate = results[0].text.replace(/\s+/g, "");
    }

    res.json({
      status: "success",
      plate: plate,
      image_url: `https://${req.headers.host}/${filePath}`
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ status: "error", message: err });
  }
});

// Untuk menampilkan file upload
app.use("/uploads", express.static("uploads"));

app.get("/", (req, res) => {
  res.send("Plate Recognition Server Running");
});

const PORT = process.env.PORT || 10000;
app.listen(PORT, () => console.log("🚀 Server running on port", PORT));
