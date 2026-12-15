const express = require("express");
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const Product = require("../models/Product");

const router = express.Router();

function createRequestError(message, statusCode) {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
}

router.post("/", async (req, res) => {
    const session = await mongoose.startSession();
    let orderId;

    try {
        await session.withTransaction(async () => {
            const cart = await Cart.findOne().session(session);
            if (!cart || cart.items.length === 0) {
                throw createRequestError("Cannot place an order with an empty cart", 400);
            }

            const orderItems = [];
            let totalAmount = 0;
            for (const item of cart.items) {
                const product = await Product.findOneAndUpdate(
                    { _id: item.product, stock: { $gte: item.quantity } },
                    { $inc: { stock: -item.quantity }, $set: { updatedAt: new Date() } },
                    { new: true, session, runValidators: true }
                );
                if (!product) {
                    throw createRequestError(
                        "A product is unavailable or has insufficient stock",
                        409
                    );
                }

                orderItems.push({
                    product: product._id,
                    productName: product.productName,
                    quantity: item.quantity,
                    price: product.price
                });
                totalAmount += product.price * item.quantity;
            }

            const [order] = await Order.create([{
                items: orderItems,
                totalAmount
            }], { session });
            orderId = order._id;

            cart.items = [];
            await cart.save({ session });
        });
    } finally {
        await session.endSession();
    }

    const order = await Order.findById(orderId).populate("items.product");
    return res.status(201).json(order);
});

router.get("/", async (req, res) => {
    const orders = await Order.find()
        .populate("items.product")
        .sort({ createdAt: -1 });
    return res.json(orders);
});

router.get("/:id", async (req, res) => {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return res.status(400).json({ message: "Invalid order ID" });
    }

    const order = await Order.findById(req.params.id).populate("items.product");
    if (!order) {
        return res.status(404).json({ message: "Order not found" });
    }
    return res.json(order);
});

module.exports = router;
