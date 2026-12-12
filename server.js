const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const User = require("./models/User");
const Category = require("./models/Category");
const Product = require("./models/Product");
const SaleTransaction = require("./models/SaleTransaction");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGODB_URI =
  process.env.MONGODB_URI || "mongodb://localhost:27017/jobcataloger";

// Connect to MongoDB
mongoose
  .connect(MONGODB_URI)
  .then(async () => {
    console.log("✅ Connected successfully to MongoDB database!");
    await seedInitialData();
  })
  .catch((err) => {
    console.error("❌ MongoDB Connection Error:", err.message);
  });

// --- INITIAL SEED DATA ---
async function seedInitialData() {
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    console.log("🌱 Seeding default admin user into MongoDB...");

    // Seed Initial Admin User
    await User.create([
      {
        id: 1,
        username: "Admin",
        password: "owner123",
        name: "Joseph Junior",
        role: "ADMIN",
        phone: "0758248225",
        email: "test@test.com",
      },
    ]);
    console.log("✅ Default admin account populated in MongoDB!");
  }
}

// --- AUTHENTICATION & TOKEN HELPERS ---
const crypto = require("crypto");
const JWT_SECRET =
  process.env.JWT_SECRET || "jobcataloger_secure_secret_key_2026";

function generateToken(user) {
  const payload = {
    id: user.id,
    username: user.username,
    role: user.role,
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
  };
  const payloadBase64 = Buffer.from(JSON.stringify(payload)).toString(
    "base64url",
  );
  const signature = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(payloadBase64)
    .digest("base64url");
  return `${payloadBase64}.${signature}`;
}

function verifyToken(token) {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadBase64, signature] = parts;
  const expectedSignature = crypto
    .createHmac("sha256", JWT_SECRET)
    .update(payloadBase64)
    .digest("base64url");
  if (signature !== expectedSignature) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(payloadBase64, "base64url").toString("utf8"),
    );
    if (payload.exp && Date.now() > payload.exp) return null;
    return payload;
  } catch (err) {
    return null;
  }
}

// Authentication Middleware
function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || req.headers["x-auth-token"];
  if (!authHeader) {
    return res
      .status(401)
      .json({ error: "Unauthorized: Authentication token required" });
  }
  const token = authHeader.startsWith("Bearer ")
    ? authHeader.slice(7)
    : authHeader;
  const decoded = verifyToken(token);
  if (!decoded) {
    return res
      .status(401)
      .json({ error: "Unauthorized: Invalid or expired token" });
  }
  req.user = decoded;
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== "ADMIN") {
    return res
      .status(403)
      .json({ error: "Forbidden: Admin privileges required" });
  }
  next();
}

// --- REST API ENDPOINTS ---

// Healthcheck
app.get("/api/health", (req, res) => {
  res.json({ status: "OK", database: "MongoDB", timestamp: new Date() });
});

// AUTH API
app.post("/api/login", async (req, res) => {
  try {
    const { username, password } = req.body || {};
    if (!username || !password) {
      return res
        .status(400)
        .json({ error: "Username and password are required" });
    }
    const trimmedUsername = String(username).trim();
    const trimmedPassword = String(password).trim();
    const escapedUsername = trimmedUsername.replace(
      /[.*+?^${}()|[\]\\]/g,
      "\\$&",
    );

    const user = await User.findOne({
      username: { $regex: new RegExp(`^${escapedUsername}$`, "i") },
      password: trimmedPassword,
    });

    if (!user) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    const token = generateToken(user);
    const responseUser = user.toObject();
    responseUser.token = token;

    res.json(responseUser);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// USERS API (Protected)
app.get("/api/users", requireAuth, async (req, res) => {
  try {
    const users = await User.find().sort({ role: 1, name: 1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/users", requireAuth, requireAdmin, async (req, res) => {
  try {
    const lastUser = await User.findOne().sort({ id: -1 });
    const nextId = lastUser ? lastUser.id + 1 : 1;
    const newUser = await User.create({ ...req.body, id: nextId });
    res.status(201).json(newUser);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put("/api/users/:id", requireAuth, async (req, res) => {
  try {
    const updatedUser = await User.findOneAndUpdate(
      { id: parseInt(req.params.id) },
      req.body,
      { new: true },
    );
    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json(updatedUser);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/users/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    await User.deleteOne({ id: parseInt(req.params.id) });
    res.json({ message: "User deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CATEGORIES API (Protected)
app.get("/api/categories", requireAuth, async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/categories", requireAuth, requireAdmin, async (req, res) => {
  try {
    const lastCat = await Category.findOne().sort({ id: -1 });
    const nextId = lastCat ? lastCat.id + 1 : 1;
    const newCategory = await Category.create({ ...req.body, id: nextId });
    res.status(201).json(newCategory);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PRODUCTS API (Protected)
app.get("/api/products", requireAuth, async (req, res) => {
  try {
    const products = await Product.find().sort({ name: 1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/products", requireAuth, requireAdmin, async (req, res) => {
  try {
    const lastProduct = await Product.findOne().sort({ id: -1 });
    const nextId = lastProduct ? lastProduct.id + 1 : 1;
    const newProduct = await Product.create({ ...req.body, id: nextId });
    res.status(201).json(newProduct);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.put("/api/products/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    const updated = await Product.findOneAndUpdate(
      { id: parseInt(req.params.id) },
      req.body,
      { new: true },
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.patch("/api/products/:id/stock", requireAuth, async (req, res) => {
  try {
    const { stockQuantity } = req.body;
    const updated = await Product.findOneAndUpdate(
      { id: parseInt(req.params.id) },
      { stockQuantity },
      { new: true },
    );
    res.json(updated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.delete("/api/products/:id", requireAuth, requireAdmin, async (req, res) => {
  try {
    await Product.deleteOne({ id: parseInt(req.params.id) });
    res.json({ message: "Product deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// SALES API (Protected)
app.get("/api/sales", requireAuth, async (req, res) => {
  try {
    const sales = await SaleTransaction.find().sort({ timestamp: -1 });
    res.json(sales);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post("/api/sales", requireAuth, async (req, res) => {
  try {
    const {
      productId,
      quantity,
      unitCostPrice,
      unitSellingPrice,
      workerId,
      workerName,
      productName,
      categoryName,
    } = req.body;

    // Check product stock
    const product = await Product.findOne({ id: productId });
    if (!product || product.stockQuantity < quantity) {
      return res
        .status(400)
        .json({ error: "Insufficient stock available in MongoDB database" });
    }

    const totalSaleAmount = quantity * unitSellingPrice;
    const totalCostAmount = quantity * unitCostPrice;
    const profit = totalSaleAmount - totalCostAmount;

    const lastSale = await SaleTransaction.findOne().sort({ id: -1 });
    const nextId = lastSale ? lastSale.id + 1 : 1;

    const newSale = await SaleTransaction.create({
      id: nextId,
      productId,
      productName: productName || product.name,
      categoryName: categoryName || product.categoryName,
      quantity,
      unitCostPrice,
      unitSellingPrice,
      totalSaleAmount,
      totalCostAmount,
      profit,
      workerId,
      workerName,
      timestamp: Date.now(),
    });

    // Reduce product stock in MongoDB
    await Product.updateOne(
      { id: productId },
      { $inc: { stockQuantity: -quantity } },
    );

    res.status(201).json(newSale);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(
    `🚀 Job Cataloger MongoDB Server running on http://0.0.0.0:${PORT} (Accessible via http://192.168.100.2:${PORT})`,
  );
});
