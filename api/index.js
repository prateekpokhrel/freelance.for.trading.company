const crypto = require("node:crypto");
const fs = require("node:fs/promises");
const path = require("node:path");
require("dotenv").config();

const express = require("express");

const app = express();
const publicDirectory = path.join(__dirname, "..", "public");
const dataDirectory = path.join(__dirname, "..", "data");
const storePath = path.join(dataDirectory, "store.json");
const uploadDirectory = path.join(publicDirectory, "uploads");
const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;
const sessions = new Set();
const maxImageBytes = 5 * 1024 * 1024;
const imageTypes = {
  "image/jpeg": { extension: "jpg", signature: buffer => buffer.length >= 3
    && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff },
  "image/png": { extension: "png", signature: buffer => buffer.length >= 8
    && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) },
  "image/webp": { extension: "webp", signature: buffer => buffer.length >= 12
    && buffer.toString("ascii", 0, 4) === "RIFF" && buffer.toString("ascii", 8, 12) === "WEBP" },
  "image/gif": { extension: "gif", signature: buffer => buffer.length >= 6
    && ["GIF87a", "GIF89a"].includes(buffer.toString("ascii", 0, 6)) }
};

const initialProducts = [
  {
    id: 1,
    name: "HMDR Board",
    name_ne: "एचएमडीआर बोर्ड",
    category: "boards",
    description: "High moisture-resistant board for durable interior applications.",
    description_ne: "टिकाउ भित्री प्रयोगका लागि उच्च moisture-resistant बोर्ड।",
    price: null,
    image_url: "/uploads/hmdr.jpg",
    active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 2,
    name: "MDF Board",
    name_ne: "एमडीएफ बोर्ड",
    category: "boards",
    description: "Medium-density fibreboard for furniture and interior work.",
    description_ne: "फर्निचर तथा भित्री कार्यका लागि medium-density fibreboard।",
    price: null,
    image_url: "/uploads/mdf.jpg",
    active: true,
    created_at: new Date().toISOString()
  },
  {
    id: 3,
    name: "Plywood",
    name_ne: "प्लाइवुड",
    category: "boards",
    description: "Strong and versatile plywood for construction and furniture projects.",
    description_ne: "निर्माण तथा फर्निचर परियोजनाका लागि बलियो र बहुपयोगी प्लाइवुड।",
    price: null,
    image_url: "/uploads/plywood.jpg",
    active: true,
    created_at: new Date().toISOString()
  }
];
const initialCategories = [
  { id: "boards", name: "Boards & sheets", name_ne: "बोर्ड तथा पाना" },
  { id: "panels", name: "Panels", name_ne: "प्यानल" },
  { id: "timber", name: "Timber", name_ne: "काठ" }
];

let store;
let storePromise;

async function saveStore() {
  const temporaryPath = `${storePath}.${process.pid}.tmp`;
  await fs.writeFile(temporaryPath, JSON.stringify(store, null, 2));
  await fs.rename(temporaryPath, storePath);
}

async function loadStore() {
  await fs.mkdir(dataDirectory, { recursive: true });
  try {
    store = JSON.parse(await fs.readFile(storePath, "utf8"));
    if (!Array.isArray(store.products) || !Array.isArray(store.enquiries)) {
      throw new Error("The local data file must contain products and enquiries arrays.");
    }

    if (!Array.isArray(store.categories)) {
      store.categories = initialCategories;
      await saveStore();
    }
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    store = { products: initialProducts, categories: initialCategories, enquiries: [] };
    await saveStore();
  }
}

function ensureStore() {
  if (!storePromise) storePromise = loadStore();
  return storePromise;
}

function categorySlug(name) {
  return name.trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function decodeUploadedImage(dataUrl) {
  if (typeof dataUrl !== "string" || dataUrl.length > 7_000_000) {
    throw new Error("The selected image is too large. Choose an image under 5 MB.");
  }

  const match = dataUrl.match(/^data:(image\/(?:jpeg|png|webp|gif));base64,(.+)$/);
  if (!match) {
    throw new Error("Choose a JPG, PNG, WEBP or GIF image.");
  }

  const imageType = imageTypes[match[1]];
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length === 0 || buffer.length > maxImageBytes || !imageType.signature(buffer)) {
    throw new Error("The selected image is invalid or larger than 5 MB.");
  }
  return { buffer, extension: imageType.extension };
}

async function saveUploadedImage(dataUrl) {
  const image = decodeUploadedImage(dataUrl);
  await fs.mkdir(uploadDirectory, { recursive: true });
  const filename = `${Date.now()}-${crypto.randomBytes(12).toString("hex")}.${image.extension}`;
  await fs.writeFile(path.join(uploadDirectory, filename), image.buffer);
  return `/uploads/${filename}`;
}

async function deleteUploadedImage(imageUrl) {
  if (typeof imageUrl !== "string" || !imageUrl.startsWith("/uploads/")) return;
  const filename = path.basename(imageUrl);
  try {
    await fs.unlink(path.join(uploadDirectory, filename));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
}

function safeEqual(first, second) {
  const firstBuffer = Buffer.from(first);
  const secondBuffer = Buffer.from(second);
  return firstBuffer.length === secondBuffer.length && crypto.timingSafeEqual(firstBuffer, secondBuffer);
}

function requireAdmin(req, res, next) {
  const authorization = req.headers.authorization || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ error: "Please sign in as an administrator." });
  }
  next();
}

app.use(express.json({ limit: "8mb" }));

app.use(async (req, res, next) => {
  try {
    await ensureStore();
    next();
  } catch (error) {
    console.error("Could not initialize the data store:", error);
    res.status(500).json({ error: "The shop data is temporarily unavailable." });
  }
});

app.get("/api/health", (req, res) => res.json({ ok: true, service: "Bhattarai Trading API" }));

app.get("/api/products", (req, res) => {
  res.json(store.products.filter(product => product.active));
});

app.get("/api/categories", (req, res) => {
  res.json(store.categories);
});

app.post("/api/enquiries", async (req, res) => {
  const { name, phone, email, message, product_id } = req.body || {};
  if (typeof name !== "string" || !name.trim()
      || typeof phone !== "string" || !phone.trim()
      || typeof message !== "string" || !message.trim()) {
    return res.status(400).json({ error: "Name, phone and message are required." });
  }
  if ([name, phone, email || "", message].some(value => typeof value !== "string" || value.length > 2000)) {
    return res.status(400).json({ error: "Input is too long." });
  }

  const enquiry = {
    id: Date.now(),
    name: name.trim(),
    phone: phone.trim(),
    email: email ? email.trim() : null,
    message: message.trim(),
    product_id: product_id || null,
    created_at: new Date().toISOString()
  };
  store.enquiries.unshift(enquiry);
  try {
    await saveStore();
  } catch (error) {
    store.enquiries.shift();
    console.error("Could not save enquiry:", error);
    return res.status(500).json({ error: "Could not save your enquiry." });
  }
  res.status(201).json({ message: "Your enquiry has been received." });
});

app.post("/api/admin/login", (req, res) => {
  if (!adminEmail || !adminPassword) {
    return res.status(503).json({ error: "Administrator login is not configured on this server." });
  }
  const { email, password } = req.body || {};
  if (typeof email !== "string" || typeof password !== "string"
      || !safeEqual(email, adminEmail) || !safeEqual(password, adminPassword)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  const token = crypto.randomBytes(32).toString("hex");
  sessions.add(token);
  res.json({ token });
});

app.post("/api/admin/logout", requireAdmin, (req, res) => {
  sessions.delete(req.headers.authorization.slice(7));
  res.json({ message: "Signed out." });
});

app.get("/api/admin/enquiries", requireAdmin, (req, res) => {
  res.json(store.enquiries.slice(0, 200));
});

app.get("/api/admin/categories", requireAdmin, (req, res) => {
  res.json(store.categories);
});

app.post("/api/admin/categories", requireAdmin, async (req, res) => {
  const { name, name_ne } = req.body || {};
  if (typeof name !== "string" || !name.trim() || name.trim().length > 60) {
    return res.status(400).json({ error: "Enter a category name up to 60 characters." });
  }
  if (name_ne != null && (typeof name_ne !== "string" || name_ne.trim().length > 60)) {
    return res.status(400).json({ error: "The Nepali category name must be up to 60 characters." });
  }

  const cleanName = name.trim();
  const baseId = categorySlug(cleanName);
  if (!baseId) {
    return res.status(400).json({ error: "Category name must contain letters or numbers." });
  }
  if (store.categories.some(category => category.name.toLowerCase() === cleanName.toLowerCase())) {
    return res.status(409).json({ error: "This category already exists." });
  }

  let id = baseId;
  let suffix = 2;
  while (store.categories.some(category => category.id === id)) {
    id = `${baseId}-${suffix}`;
    suffix += 1;
  }

  const category = { id, name: cleanName, name_ne: typeof name_ne === "string" ? name_ne.trim() : "" };
  store.categories.push(category);
  try {
    await saveStore();
  } catch (error) {
    store.categories.pop();
    console.error("Could not save category:", error);
    return res.status(500).json({ error: "Could not add category." });
  }
  res.status(201).json(category);
});

app.post("/api/admin/products", requireAdmin, async (req, res) => {
  const { name, name_ne, category, description, description_ne, price, image_url, image_data } = req.body || {};
  if (typeof name !== "string" || !name.trim()
      || !store.categories.some(item => item.id === category)) {
    return res.status(400).json({ error: "Product name and a valid category are required." });
  }
  const parsedPrice = price === "" || price == null ? null : Number(price);
  if (parsedPrice !== null && (!Number.isFinite(parsedPrice) || parsedPrice < 0)) {
    return res.status(400).json({ error: "Price must be a non-negative number." });
  }
  if ([name, name_ne || "", description || "", description_ne || "", image_url || ""]
      .some(value => typeof value !== "string" || value.length > 2000)) {
    return res.status(400).json({ error: "Product details are too long." });
  }
  if (name_ne != null && name_ne.trim().length > 120) {
    return res.status(400).json({ error: "The Nepali product name must be up to 120 characters." });
  }

  let uploadedImageUrl;
  try {
    uploadedImageUrl = image_data ? await saveUploadedImage(image_data) : null;
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }

  const product = {
    id: Math.max(0, ...store.products.map(item => item.id)) + 1,
    name: name.trim(),
    name_ne: typeof name_ne === "string" ? name_ne.trim() : "",
    category,
    description: description ? description.trim() : "",
    description_ne: typeof description_ne === "string" ? description_ne.trim() : "",
    price: parsedPrice,
    image_url: uploadedImageUrl || (image_url ? image_url.trim() : null),
    active: true,
    created_at: new Date().toISOString()
  };
  store.products.unshift(product);
  try {
    await saveStore();
  } catch (error) {
    store.products.shift();
    if (uploadedImageUrl) {
      try {
        await deleteUploadedImage(uploadedImageUrl);
      } catch (cleanupError) {
        console.error("Could not clean up uploaded product image:", cleanupError);
      }
    }
    console.error("Could not save product:", error);
    return res.status(500).json({ error: "Could not create product." });
  }
  res.status(201).json(product);
});

app.delete("/api/admin/products/:id", requireAdmin, async (req, res) => {
  const product = store.products.find(item => String(item.id) === req.params.id && item.active);
  if (!product) return res.status(404).json({ error: "Product not found." });

  product.active = false;
  try {
    await saveStore();
  } catch (error) {
    product.active = true;
    console.error("Could not remove product:", error);
    return res.status(500).json({ error: "Could not remove product." });
  }
  try {
    await deleteUploadedImage(product.image_url);
  } catch (error) {
    console.error("Could not delete removed product image:", error);
  }
  res.json({ message: "Product removed." });
});

app.use(express.static(publicDirectory));

app.use((req, res) => {
  res.status(404).json({ error: "Not found." });
});

if (require.main === module) {
  ensureStore().then(() => {
    const port = Number(process.env.PORT) || 3000;
    app.listen(port, "127.0.0.1", () => {
      console.log(`Bhattarai Trading is running at http://localhost:${port}`);
    });
  }).catch(error => {
    console.error("Could not initialize the local data store:", error);
    process.exitCode = 1;
  });
}

module.exports = app;
