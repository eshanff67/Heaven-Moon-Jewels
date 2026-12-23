
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Admin = require("../models/Admin");

async function addAdmin() {
    try {
        const { NEW_ADMIN_NAME, NEW_ADMIN_EMAIL, NEW_ADMIN_PASSWORD } = process.env;

        if (!process.env.MONGODB_URI || !NEW_ADMIN_NAME || !NEW_ADMIN_EMAIL || !NEW_ADMIN_PASSWORD) {
            throw new Error("Required admin details are missing from .env");
        }

        await mongoose.connect(process.env.MONGODB_URI);

        const email = NEW_ADMIN_EMAIL.trim().toLowerCase();

        const existingAdmin = await Admin.findOne({ email });

        if (existingAdmin) {
            throw new Error("An account with this email already exists.");
        }

        const hashedPassword = await bcrypt.hash(NEW_ADMIN_PASSWORD, 12);

        await Admin.create({
            name: NEW_ADMIN_NAME.trim(),
            email,
            password: hashedPassword,
            role: "admin"
        });

        console.log("Additional admin created successfully!");

    } catch (error) {
        console.error("Admin creation failed:", error.message);
        process.exitCode = 1;

    } finally {
        if (mongoose.connection.readyState) {
            await mongoose.disconnect();
        }
    }
}

addAdmin();
