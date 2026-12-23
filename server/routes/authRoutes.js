
const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Customer = require("../models/Customer");
const Admin = require("../models/Admin");

const router = express.Router();

// Universal sign in: admin or customer
router.post("/login", async (req, res) => {
    try {
        const email = String(req.body.email || "").trim().toLowerCase();
        const password = req.body.password;

        if (!email || typeof password !== "string" || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        // Check admin account first
        const admin = await Admin.findOne({ email }).select("+password");

        if (admin && admin.isActive &&
            await bcrypt.compare(password, admin.password)) {
            const token = jwt.sign(
                { id: admin._id.toString(), type: "admin" },
                process.env.JWT_SECRET,
                { expiresIn: "8h" }
            );

            return res.json({
                success: true,
                type: "admin",
                token,
                user: {
                    name: admin.name,
                    email: admin.email
                }
            });
        }

        // Otherwise check customer account
        const customer = await Customer.findOne({ email }).select("+password");

        if (!customer || !customer.isActive ||
            !(await bcrypt.compare(password, customer.password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        const token = jwt.sign(
            { id: customer._id.toString(), type: "customer" },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.json({
            success: true,
            type: "customer",
            token,
            user: {
                name: customer.name,
                email: customer.email
            }
        });
    } catch (error) {
        console.error("Login error:", error.message);
        res.status(500).json({
            success: false,
            message: "Sign in failed"
        });
    }
});

// Customer registration
router.post("/register", async (req, res) => {
    try {
        const name = String(req.body.name || "").trim();
        const email = String(req.body.email || "").trim().toLowerCase();
        const password = req.body.password;

        if (!name || !email || typeof password !== "string") {
            return res.status(400).json({
                success: false,
                message: "Please complete all fields"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email address"
            });
        }

        const existing = await Customer.findOne({ email });

        if (existing || await Admin.exists({ email })) {
            return res.status(409).json({
                success: false,
                message: "An account with this email already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        await Customer.create({
            name,
            email,
            password: hashedPassword
        });

        res.status(201).json({
            success: true,
            message: "Account created. You can now sign in."
        });
    } catch (error) {
        console.error("Registration error:", error.message);
        res.status(500).json({
            success: false,
            message: "Could not create your account"
        });
    }
});

module.exports = router;
