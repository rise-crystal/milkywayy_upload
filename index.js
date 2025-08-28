import express from "express";
import multer from "multer";
import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";

dotenv.config();
const app = express();
const upload = multer({ storage: multer.memoryStorage() });

// Konfigurasi Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Agar bisa membaca form-data
app.use(express.urlencoded({ extended: true }));

// Halaman HTML sederhana
app.get("/", (req, res) => {
  res.send(`
    <h2>Upload Gambar</h2>
    <form action="/upload" method="POST" enctype="multipart/form-data">
      <input type="file" name="image" accept="image/*" required />
      <button type="submit">Click to Upload</button>
    </form>
  `);
});

// Endpoint untuk upload
app.post("/upload", upload.single("image"), async (req, res) => {
  try {
    const file = req.file;
    const result = await cloudinary.uploader.upload_stream(
      { resource_type: "image" },
      (error, result) => {
        if (error) return res.send("Gagal upload: " + error.message);
        res.send(`Upload berhasil! Link: <a href="${result.secure_url}" target="_blank">${result.secure_url}</a>`);
      }
    );

    // Kirim buffer ke Cloudinary
    if (file) result.end(file.buffer);
  } catch (err) {
    res.send("Error: " + err.message);
  }
});

// Jalankan server lokal
app.listen(3000, () => console.log("Server running on http://localhost:3000"));
