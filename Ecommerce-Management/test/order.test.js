const test = require("node:test");
const assert = require("node:assert/strict");
const mongoose = require("mongoose");
const Order = require("../models/Order");

test("order validation rejects an empty items list", async () => {
    const order = new Order({ items: [], totalAmount: 0 });

    await assert.rejects(order.validate(), error => {
        assert.equal(
            error.errors.items.message,
            "An order must contain at least one item"
        );
        return true;
    });
});
//next test checks that the order validation accepts a non-empty items list


test("order validation accepts a non-empty items list", async () => {
    const order = new Order({
        items: [{
            product: new mongoose.Types.ObjectId(),
            productName: "Notebook",
            quantity: 1,
            price: 4.5
        }],
        totalAmount: 4.5
    });

    await assert.doesNotReject(order.validate());
});
