const express = require("express");
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const { isValidQuantity } = require("../utils/validation");

const router = express.Router();

async function getCart() {
    let cart = await Cart.findOne();
    if (!cart) {
        cart = await Cart.create({ items: [] });
    }
    return cart;
}

async function getCartResponse(cart) {
    await cart.populate("items.product");
    const items = cart.items
        .filter((item) => item.product)
        .map((item) => ({
            product: item.product,
            quantity: item.quantity,
            subtotal: item.product.price * item.quantity
        }));

    return {
        _id: cart._id,
        items,
        totalAmount: items.reduce((total, item) => total + item.subtotal, 0)
    };
}

router.get("/", async (req, res) => {
    const cart = await Cart.findOne();
    if (!cart) {
        return res.json({ items: [], totalAmount: 0 });
    }
    return res.json(await getCartResponse(cart));
});

router.post("/", async (req, res) => {
    const { productId, quantity = 1 } = req.body || {};
    if (!mongoose.isObjectIdOrHexString(productId)) {
        return res.status(400).json({ message: "A valid productId is required" });
    }
    if (!isValidQuantity(quantity)) {
        return res.status(400).json({ message: "quantity must be a positive integer" });
    }

    const product = await Product.findById(productId);
    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }

    const cart = await getCart();
    const item = cart.items.find((entry) => entry.product.equals(product._id));
    const requestedQuantity = quantity + (item ? item.quantity : 0);
    if (requestedQuantity > product.stock) {
        return res.status(409).json({ message: "Requested quantity exceeds available stock" });
    }

    if (item) {
        item.quantity = requestedQuantity;
    } else {
        cart.items.push({ product: product._id, quantity });
    }
    await cart.save();
    return res.status(201).json(await getCartResponse(cart));
});

router.put("/:productId", async (req, res) => {
    const { productId } = req.params;
    const { quantity } = req.body || {};
    if (!mongoose.isObjectIdOrHexString(productId)) {
        return res.status(400).json({ message: "Invalid product ID" });
    }
    if (!isValidQuantity(quantity)) {
        return res.status(400).json({ message: "quantity must be a positive integer" });
    }

    const [cart, product] = await Promise.all([
        Cart.findOne(),
        Product.findById(productId)
    ]);
    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }
    if (quantity > product.stock) {
        return res.status(409).json({ message: "Requested quantity exceeds available stock" });
    }

    const item = cart && cart.items.find((entry) => entry.product.equals(product._id));
    if (!item) {
        return res.status(404).json({ message: "Product is not in the cart" });
    }

    item.quantity = quantity;
    await cart.save();
    return res.json(await getCartResponse(cart));
});

router.delete("/:productId", async (req, res) => {
    if (!mongoose.isObjectIdOrHexString(req.params.productId)) {
        return res.status(400).json({ message: "Invalid product ID" });
    }

    const cart = await Cart.findOne();
    if (!cart) {
        return res.status(404).json({ message: "Cart is empty" });
    }

    const itemIndex = cart.items.findIndex((item) => item.product.equals(req.params.productId));
    if (itemIndex === -1) {
        return res.status(404).json({ message: "Product is not in the cart" });
    }

    cart.items.splice(itemIndex, 1);
    await cart.save();
    return res.json(await getCartResponse(cart));
});

module.exports = router;
