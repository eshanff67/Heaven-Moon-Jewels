
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");

async function createFirstAdmin() {
    try {
        if (!process.env.MONGODB_URI) {
            throw new Error("MONGODB_URI is missing");
        }

        if (!process.env.ADMIN_EMAIL ||
            !process.env.ADMIN_PASSWORD ||
            !process.env.ADMIN_NAME) {
            throw new Error("Admin setup details are missing");
        }

        await mongoose.connect(process.env.MONGODB_URI);

        const existingAdmin = await Admin.countDocuments();

        if (existingAdmin > 0) {
            throw new Error(
                "An admin already exists. Setup cancelled."
            );
        }

        const hashedPassword = await bcrypt.hash(
            process.env.ADMIN_PASSWORD,
            12
        );

        await Admin.create({
            name: process.env.ADMIN_NAME,
            email: process.env.ADMIN_EMAIL,
            password: hashedPassword,
            role: "owner"
        });

        console.log("First admin created successfully!");

    } catch (error) {
        console.error("Admin setup failed:", error.message);
        process.exitCode = 1;

    } finally {
        await mongoose.disconnect();
    }
}

createFirstAdmin();
