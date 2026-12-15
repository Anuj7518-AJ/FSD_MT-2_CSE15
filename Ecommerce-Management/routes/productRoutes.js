const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Product = require("../models/Product");
const { validateProductInput } = require("../utils/validation");

router.post("/", async (req, res) => {
    const { input, error } = validateProductInput(req.body, false);
    if (error) {
        return res.status(400).json({ message: error });
    }

    const product = await Product.create(input);
    return res.status(201).json(product);
});

router.get("/", async (req, res) => {
    const products = await Product.find().sort({ createdAt: -1 });
    return res.json(products);
});

router.get("/:id", async (req, res) => {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }
    return res.json(product);
});

router.put("/:id", async (req, res) => {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return res.status(400).json({ message: "Invalid product ID" });
    }

    const { input, error } = validateProductInput(req.body, true);
    if (error) {
        return res.status(400).json({ message: error });
    }

    input.updatedAt = new Date();
    const product = await Product.findByIdAndUpdate(req.params.id, input, {
        new: true,
        runValidators: true
    });
    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }
    return res.json(product);
});

router.delete("/:id", async (req, res) => {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
        return res.status(400).json({ message: "Invalid product ID" });
    }

    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
        return res.status(404).json({ message: "Product not found" });
    }
    return res.json({ message: "Product deleted successfully" });
});

module.exports = router;