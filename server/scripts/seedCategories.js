
require("dotenv").config();

const mongoose = require("mongoose");
const Category = require("../models/Category");

async function seedCategories() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);

        const categories = [
            "Rings",
            "Necklaces",
            "Earrings",
            "Bangles",
            "Sets"
        ];

        for (const name of categories) {
            const slug = name.toLowerCase();

            await Category.updateOne(
                { slug },
                {
                    $setOnInsert: {
                        name,
                        slug,
                        description: "",
                        isActive: true
                    }
                },
                { upsert: true }
            );
        }

        console.log("Default categories ready!");

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

seedCategories();
