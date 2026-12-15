const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema({
    items: {
        type: [{
            product: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Product",
                required: true
            },
            productName: {
                type: String,
                required: true
            },
            quantity: {
                type: Number,
                required: true,
                min: 1,
                validate: Number.isInteger
            },
            price: {
                type: Number,
                required: true,
                min: 0
            }
        }],
        validate: {
            validator: items => items.length > 0,
            message: "An order must contain at least one item"
        }
    },
    totalAmount: {
        type: Number,
        required: true,
        min: 0
    },
    status: {
        type: String,
        default: "Placed"
    },
}, { timestamps: true });

module.exports = mongoose.model("Order", orderSchema);