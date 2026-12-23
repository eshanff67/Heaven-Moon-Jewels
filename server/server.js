const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const productRoutes = require("./routes/productRoutes");
const adminRoutes = require("./routes/adminRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Reuse the MongoDB connection between warm Vercel requests.
async function connectDB() {
    if (mongoose.connection.readyState === 1) return;

    if (!global.__hmjMongoPromise) {
        global.__hmjMongoPromise = mongoose.connect(
            process.env.MONGODB_URI,
            {
                serverSelectionTimeoutMS: 10000,
                connectTimeoutMS: 10000,
                maxPoolSize: 10
            }
        ).catch(error => {
            global.__hmjMongoPromise = null;
            throw error;
        });
    }

    await global.__hmjMongoPromise;
}

// Health check
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Heaven and Moon Jewels API is running!"
    });
});

// Connect to MongoDB before handling API requests.
app.use("/api", async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        console.error("MongoDB connection error:", error.message);
        res.status(503).json({
            success: false,
            message: "Database temporarily unavailable. Please try again."
        });
    }
});

app.use("/api/products", productRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/auth", authRoutes);

// Vercel uses the exported Express app.
module.exports = app;

// Run a local server only during local development.
if (!process.env.VERCEL) {
    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}