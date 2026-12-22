
const express = require("express");
const router = express.Router();
const protectAdmin = require("../middleware/authMiddleware");
const mongoose = require("mongoose");
const Product = require("../models/Product");

// GET all active products
router.get("/", async (req, res) => {
    try {
        const products = await Product.find({ isActive: true })
            .populate("category", "name slug")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: products.length,
            products
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Could not fetch products"
        });
    }
});

// GET one product
router.get("/:id", async (req, res) => {
    try {
        const product = await Product.findOne({
            _id: req.params.id,
            isActive: true
        }).populate("category", "name slug");

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.json({
            success: true,
            product
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid product ID"
        });
    }
});

// CREATE product (admin only)
router.post("/", protectAdmin, async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            compareAtPrice,
            category,
            images,
            stock,
            sku,
            isFeatured
        } = req.body;

        if (
            !name?.trim() ||
            !description?.trim() ||
            !Number.isFinite(price) ||
            price < 0 ||
            !mongoose.isValidObjectId(category)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid product details"
            });
        }

        const slug = name.trim()
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-|-$/g, "");

        const product = await Product.create({
            name: name.trim(),
            slug: `${slug}-${Date.now()}`,
            description: description.trim(),
            price,
            compareAtPrice,
            category,
            images: images || [],
            stock: stock || 0,
            sku,
            isFeatured: !!isFeatured
        });

        res.status(201).json({
            success: true,
            product
        });

    } catch (error) {
        console.error(error.message);

        res.status(400).json({
            success: false,
            message: "Could not create product"
        });
    }
});

// UPDATE product (admin only)
router.put("/:id", protectAdmin, async (req, res) => {
    try {
        const product = await Product.findByIdAndUpdate(
            req.params.id,
            { $set: req.body },
            { new: true, runValidators: true }
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.json({
            success: true,
            product
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Could not update product"
        });
    }
});

// DELETE product (admin only)
router.delete("/:id", protectAdmin, async (req, res) => {
    try {
        const product = await Product.findByIdAndDelete(
            req.params.id
        );

        if (!product) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.json({
            success: true,
            message: "Product deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Could not delete product"
        });
    }
});


module.exports = router;
