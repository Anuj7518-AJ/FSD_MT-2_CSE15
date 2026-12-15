const PRODUCT_FIELDS = ["productName", "category", "price", "stock", "description"];
const REQUIRED_PRODUCT_FIELDS = ["productName", "category", "price", "stock"];

function validateProductInput(body, partial) {
    if (!body || typeof body !== "object" || Array.isArray(body)) {
        return { error: "Request body must be a JSON object" };
    }

    const keys = Object.keys(body);
    const unknownField = keys.find((key) => !PRODUCT_FIELDS.includes(key));
    if (unknownField) {
        return { error: `Unknown product field: ${unknownField}` };
    }
    if (partial && keys.length === 0) {
        return { error: "Provide at least one product field to update" };
    }

    if (!partial) {
        const missingField = REQUIRED_PRODUCT_FIELDS.find((field) => !keys.includes(field));
        if (missingField) {
            return { error: `${missingField} is required` };
        }
    }

    const input = {};
    for (const field of keys) {
        const value = body[field];
        if (field === "productName" || field === "category") {
            if (typeof value !== "string" || value.trim().length === 0) {
                return { error: `${field} must be a non-empty string` };
            }
            input[field] = value.trim();
        } else if (field === "description") {
            if (typeof value !== "string") {
                return { error: "description must be a string" };
            }
            input[field] = value.trim();
        } else if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
            return { error: `${field} must be a non-negative number` };
        } else if (field === "stock" && !Number.isInteger(value)) {
            return { error: "stock must be a non-negative integer" };
        } else {
            input[field] = value;
        }
    }

    return { input };
}

function isValidQuantity(quantity) {
    return Number.isInteger(quantity) && quantity > 0;
}

module.exports = { validateProductInput, isValidQuantity };
