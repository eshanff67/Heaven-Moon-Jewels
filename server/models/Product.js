
const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        slug: {
            type: String,
            unique: true,
            lowercase: true,
            trim: true
        },

        description: {
            type: String,
            required: true
        },

        price: {
            type: Number,
            required: true,
            min: 0
        },

        compareAtPrice: {
            type: Number,
            default: null
        },

        category: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true
        },

        images: [{
            url: {
                type: String,
                required: true
            },
            alt: {
                type: String,
                default: ""
            }
        }],

        stock: {
            type: Number,
            default: 0,
            min: 0
        },

        sku: {
            type: String,
            trim: true,
            unique: true,
            sparse: true
        },

        isActive: {
            type: Boolean,
            default: true
        },

        isFeatured: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Product", productSchema);
