const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const cors = require("cors");

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/cart", require("./routes/cartRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));

app.get("/", (req, res) => {
    res.json({ message: "E-Commerce Management System API is running" });
});

app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});

app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    let statusCode = error.statusCode || error.status || 500;
    if (error.name === "ValidationError" || error.name === "CastError") {
        statusCode = 400;
    } else if (error.code === 11000) {
        statusCode = 409;
    }

    if (statusCode >= 500) {
        console.error("Request failed:", error.name);
        return res.status(500).json({ message: "An unexpected server error occurred" });
    }
    return res.status(statusCode).json({ message: error.message });
});

async function startServer() {
    const mongoUri = process.env.MONGO_URI && process.env.MONGO_URI.trim();
    if (!mongoUri) {
        throw new Error("MONGO_URI is required. Add it to the local .env file.");
    }

    const port = process.env.PORT ? Number(process.env.PORT) : 5000;
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
        throw new Error("PORT must be an integer between 1 and 65535.");
    }

    try {
        await mongoose.connect(mongoUri);
    } catch {
        throw new Error("Unable to connect to MongoDB. Verify MONGO_URI and Atlas network access.");
    }
    console.log("MongoDB connected successfully");

    return new Promise((resolve, reject) => {
        const server = app.listen(port, () => {
            console.log(`Server running at http://localhost:${port}`);
            resolve(server);
        });
        server.once("error", reject);
    });
}

if (require.main === module) {
    startServer().catch(async (error) => {
        console.error(`Server startup failed: ${error.message}`);
        await mongoose.disconnect();
        process.exitCode = 1;
    });
}

module.exports = { app, startServer };
