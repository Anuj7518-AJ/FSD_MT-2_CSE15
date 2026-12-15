const test = require("node:test");
const assert = require("node:assert/strict");
const { validateProductInput, isValidQuantity } = require("../utils/validation");

test("product creation accepts valid details and trims text fields", () => {
    const result = validateProductInput({
        productName: "  Notebook ",
        category: " Stationery ",
        price: 4.5,
        stock: 3,
        description: "  Ruled pages "
    }, false);

    assert.deepEqual(result, {
        input: {
            productName: "Notebook",
            category: "Stationery",
            price: 4.5,
            stock: 3,
            description: "Ruled pages"
        }
    });
});

test("product validation rejects missing, invalid, and unknown fields", () => {
    assert.match(
        validateProductInput({ productName: "Notebook" }, false).error,
        /category is required/
    );
    assert.match(
        validateProductInput({ stock: -1 }, true).error,
        /non-negative number/
    );
    assert.match(
        validateProductInput({ unknown: true }, true).error,
        /Unknown product field/
    );
    assert.match(validateProductInput({}, true).error, /at least one/);
});

test("cart quantities must be positive integers", () => {
    assert.equal(isValidQuantity(2), true);
    assert.equal(isValidQuantity(0), false);
    assert.equal(isValidQuantity(1.5), false);
});
