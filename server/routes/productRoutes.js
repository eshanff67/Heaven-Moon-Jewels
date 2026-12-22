const express = require("express");
const router = express.Router();
const protectAdmin = require("../middleware/authMiddleware");
const mongoose = require("mongoose");
const Product = require("../models/Product");
const Category = require("../models/Category");

async function getCategoryId(value) {
    if (mongoose.isValidObjectId(value)) return value;
    const category = await Category.findOne({ name: new RegExp("^" + String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "$", "i"), isActive: true });
    return category?._id;
}

router.get("/", async (req, res) => {
    try {
        const products = await Product.find({ isActive: true }).populate("category", "name slug").sort({ createdAt: -1 });
        res.json({ success: true, count: products.length, products });
    } catch (error) {
        res.status(500).json({ success: false, message: "Could not fetch products" });
    }
});

router.get("/:id", async (req, res) => {
    try {
        const product = await Product.findOne({ _id: req.params.id, isActive: true }).populate("category", "name slug");
        if (!product) return res.status(404).json({ success: false, message: "Product not found" });
        res.json({ success: true, product });
    } catch (error) {
        res.status(400).json({ success: false, message: "Invalid product ID" });
    }
});

router.post("/", protectAdmin, async (req, res) => {
    try {
        const { name, description, price, compareAtPrice, category, images, stock, sku, isFeatured, material } = req.body;
        const categoryId = await getCategoryId(category);
        if (!name?.trim() || !description?.trim() || !Number.isFinite(price) || price < 0 || !categoryId) {
            return res.status(400).json({ success: false, message: "Please provide valid product details and category" });
        }
        const slug = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        const product = await Product.create({
            name: name.trim(), slug: `${slug}-${Date.now()}`, description: description.trim(),
            price, compareAtPrice, category: categoryId, images: Array.isArray(images) ? images : [],
            stock: Number(stock) || 0, sku, isFeatured: !!isFeatured, material: material || ""
        });
        res.status(201).json({ success: true, product });
    } catch (error) {
        console.error(error);
        res.status(400).json({ success: false, message: error.message || "Could not create product" });
    }
});

router.put("/:id", protectAdmin, async (req, res) => {
    try {
        const allowed = ["name", "description", "price", "compareAtPrice", "images", "stock", "sku", "isFeatured", "material"];
        const update = {};
        for (const key of allowed) if (req.body[key] !== undefined) update[key] = req.body[key];
        if (req.body.category !== undefined) {
            const categoryId = await getCategoryId(req.body.category);
            if (!categoryId) return res.status(400).json({ success: false, message: "Invalid category" });
            update.category = categoryId;
        }
        const product = await Product.findByIdAndUpdate(req.params.id, { $set: update }, { new: true, runValidators: true }).populate("category", "name slug");
        if (!product) return res.status(404).json({ success: false, message: "Product not found" });
        res.json({ success: true, product });
    } catch (error) {
        res.status(400).json({ success: false, message: error.message || "Could not update product" });
    }
});

router.delete("/:id", protectAdmin, async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(req.params.id);
        if (!product) return res.status(404).json({ success: false, message: "Product not found" });
        res.json({ success: true, message: "Product deleted successfully" });
    } catch (error) {
        res.status(400).json({ success: false, message: "Could not delete product" });
    }
});

module.exports = router;
