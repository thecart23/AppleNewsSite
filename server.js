// server.js
const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const cloudinary = require("cloudinary").v2;

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;
const NEWS_PATH = path.join(process.cwd(), "news.json");
const COMMENTS_PATH = path.join(process.cwd(), "comments.json");
const UPLOADS_DIR = path.join(process.cwd(), "uploads");
const PUBLIC_DIR = path.join(process.cwd(), "public");

// ensure folders/files
if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
if (!fs.existsSync(NEWS_PATH)) fs.writeFileSync(NEWS_PATH, "[]", "utf8");
if (!fs.existsSync(COMMENTS_PATH)) fs.writeFileSync(COMMENTS_PATH, "[]", "utf8");

// Cloudinary config (optional)
const CLOUD_ENABLED = !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);
if (CLOUD_ENABLED) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
  });
  console.log("🔵 Cloudinary enabled");
} else {
  console.log("⚪ Cloudinary not configured — fallback to local uploads");
}

// multer local storage (used if cloudinary not enabled)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname) || "";
    cb(null, `img_${Date.now()}${ext}`);
  }
});
const upload = multer({ storage });

// middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(PUBLIC_DIR));
app.use("/uploads", express.static(UPLOADS_DIR));

// helpers
function loadJSON(filePath) {
  try { return JSON.parse(fs.readFileSync(filePath, "utf8")); }
  catch { return []; }
}
function saveJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf8");
}

// auth utils
function generateToken() {
  const payload = { admin: true };
  const secret = process.env.JWT_SECRET || "dev_secret";
  return jwt.sign(payload, secret, { expiresIn: "8h" });
}
function authMiddleware(req, res, next) {
  const auth = req.headers.authorization;
  if (!auth) return res.status(401).json({ error: "Unauthorized" });
  const token = auth.replace("Bearer ", "");
  try {
    jwt.verify(token, process.env.JWT_SECRET || "dev_secret");
    return next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}

// --- ROUTES ---

// LOGIN (returns JWT) - body: { password }
app.post("/api/login", (req, res) => {
  const pw = req.body.password;
  if (!pw) return res.status(400).json({ error: "Missing password" });
  const ADMIN_PW = process.env.ADMIN_PASSWORD || "changeme123";
  if (pw === ADMIN_PW) {
    const token = generateToken();
    return res.json({ token });
  } else {
    return res.status(401).json({ error: "Invalid password" });
  }
});

// GET all news
app.get("/api/news", (req, res) => {
  const news = loadJSON(NEWS_PATH);
  res.json(news);
});

// GET single news by id
app.get("/api/news/:id", (req, res) => {
  const id = req.params.id;
  const news = loadJSON(NEWS_PATH);
  const item = news.find(n => String(n.id) === String(id));
  if (!item) return res.status(404).json({ error: "Not found" });
  res.json(item);
});

// POST add news (protected)
app.post("/api/news", authMiddleware, upload.single("image"), async (req, res) => {
  try {
    const { title, description, category, author } = req.body;
    if (!title || !description) return res.status(400).json({ error: "Title and description required" });

    let imageUrl = null;
    if (req.file) {
      if (CLOUD_ENABLED) {
        // upload to cloudinary
        const result = await cloudinary.uploader.upload(req.file.path, { folder: "apple-news" });
        imageUrl = result.secure_url;
        // remove local file after upload
        fs.unlink(req.file.path, () => {});
      } else {
        // local file
        imageUrl = "/uploads/" + req.file.filename;
      }
    }

    const news = loadJSON(NEWS_PATH);
    const newItem = {
      id: Date.now().toString(),
      title,
      description,
      category: category || "Generale",
      author: author || "Redazione",
      imageUrl,
      createdAt: new Date().toISOString()
    };
    news.push(newItem);
    saveJSON(NEWS_PATH, news);
    res.json(newItem);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server error" });
  }
});

// DELETE news by id (protected)
app.delete("/api/news/:id", authMiddleware, (req, res) => {
  const id = req.params.id;
  const news = loadJSON(NEWS_PATH);
  const item = news.find(n => String(n.id) === String(id));
  if (!item) return res.status(404).json({ error: "Not found" });

  // if local image, delete file
  if (item.imageUrl && !CLOUD_ENABLED && item.imageUrl.startsWith("/uploads/")) {
    const localPath = path.join(process.cwd(), item.imageUrl.replace("/", path.sep));
    fs.unlink(localPath, () => {});
  }

  const filtered = news.filter(n => String(n.id) !== String(id));
  saveJSON(NEWS_PATH, filtered);
  // also remove comments for that news
  let comments = loadJSON(COMMENTS_PATH);
  comments = comments.filter(c => String(c.newsId) !== String(id));
  saveJSON(COMMENTS_PATH, comments);

  res.json({ success: true });
});

// DELETE ALL news and images (protected)
app.delete("/api/news", authMiddleware, (req, res) => {
  saveJSON(NEWS_PATH, []);
  // delete local uploads if not using cloud
  if (!CLOUD_ENABLED) {
    fs.readdir(UPLOADS_DIR, (err, files) => {
      if (!err) files.forEach(f => fs.unlink(path.join(UPLOADS_DIR, f), () => {}));
    });
  }
  // clear comments
  saveJSON(COMMENTS_PATH, []);
  res.json({ success: true });
});

// COMMENTS
app.get("/api/news/:id/comments", (req, res) => {
  const newsId = req.params.id;
  const comments = loadJSON(COMMENTS_PATH).filter(c => String(c.newsId) === String(newsId));
  res.json(comments);
});

app.post("/api/news/:id/comments", (req, res) => {
  const newsId = req.params.id;
  const { name, message } = req.body;
  if (!message) return res.status(400).json({ error: "Message required" });
  const comments = loadJSON(COMMENTS_PATH);
  const c = {
    id: Date.now().toString(),
    newsId,
    name: name || "Anonimo",
    message,
    createdAt: new Date().toISOString()
  };
  comments.push(c);
  saveJSON(COMMENTS_PATH, comments);
  res.json(c);
});

// GET categories (derived)
app.get("/api/categories", (req, res) => {
  const news = loadJSON(NEWS_PATH);
  const cats = Array.from(new Set(news.map(n => n.category || "Generale")));
  res.json(cats);
});

// --- Like / Dislike commenti ---
app.post("/api/comments/:id/like", (req,res)=>{
  const commentId = req.params.id;
  const comments = loadJSON(COMMENTS_PATH);
  const c = comments.find(c=>String(c.id) === String(commentId));
  if(!c) return res.status(404).json({error:"Commento non trovato"});
  c.likes = (c.likes||0)+1;
  saveJSON(COMMENTS_PATH, comments);
  res.json({likes:c.likes, dislikes:c.dislikes||0});
});

app.post("/api/comments/:id/dislike", (req,res)=>{
  const commentId = req.params.id;
  const comments = loadJSON(COMMENTS_PATH);
  const c = comments.find(c=>String(c.id) === String(commentId));
  if(!c) return res.status(404).json({error:"Commento non trovato"});
  c.dislikes = (c.dislikes||0)+1;
  saveJSON(COMMENTS_PATH, comments);
  res.json({likes:c.likes||0, dislikes:c.dislikes});
});


// graceful
app.listen(PORT, () => console.log(`🚀 Server avviato su http://localhost:${PORT}`));
