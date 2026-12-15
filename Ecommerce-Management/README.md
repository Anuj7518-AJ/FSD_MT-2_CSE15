# E-Commerce Management System

A beginner-friendly REST API for managing products, a shared shopping cart, and customer orders. MongoDB stores the data, and placing an order atomically reduces product stock and empties the cart.

## Tech stack

- Node.js and Express.js
- MongoDB Atlas and Mongoose
- dotenv for local environment configuration
- Nodemon for development

## Project structure

```text
Ecommerce-Management/
├── models/
│   ├── Cart.js
│   ├── Order.js
│   └── Product.js
├── routes/
│   ├── cartRoutes.js
│   ├── orderRoutes.js
│   └── productRoutes.js
├── test/
│   └── validation.test.js
├── utils/
│   └── validation.js
├── .env.example
├── .gitignore
├── package.json
└── server.js
```

## Installation

1. Install Node.js (LTS) and create a MongoDB Atlas cluster.
2. Open a terminal in this directory and install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env`. Fill in `MONGO_URI` with your Atlas connection string and keep `.env` local; it is ignored by Git.
4. In Atlas, allow your development machine's IP address in Network Access and create a database user with suitable permissions. URL-encode special characters in the username or password used in the connection string.

`MONGO_URI` is required. `PORT` is optional and defaults to `5000`. Order placement uses MongoDB transactions, supported by MongoDB Atlas replica sets.

## Run the project

```bash
npm run dev
```

For regular use:

```bash
npm start
```

The API listens at `http://localhost:5000` by default. `GET /` is a simple health check. Run the focused validation tests with `npm test`.

## API endpoints

All request and response bodies use JSON. Product IDs and order IDs are MongoDB ObjectIds. The cart is a single shared cart intended for a practical/demo; this project does not include user accounts or authentication.

### Products

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/products` | Create a product |
| `GET` | `/api/products` | List products |
| `GET` | `/api/products/:id` | Get a product |
| `PUT` | `/api/products/:id` | Update one or more product fields |
| `DELETE` | `/api/products/:id` | Delete a product |

Create a product with `productName`, `category`, `price`, and `stock`. `description` is optional. Price and stock must be non-negative numbers; stock must be an integer.

```json
{
  "productName": "Notebook",
  "category": "Stationery",
  "price": 4.5,
  "stock": 20,
  "description": "A ruled notebook"
}
```

### Cart

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `GET` | `/api/cart` | View the cart and its calculated total |
| `POST` | `/api/cart` | Add a product (or increase its quantity) |
| `PUT` | `/api/cart/:productId` | Set a product's cart quantity |
| `DELETE` | `/api/cart/:productId` | Remove a product from the cart |

Add a product with `{"productId":"<product-id>","quantity":2}`. Quantity defaults to `1` when omitted and must be a positive integer. The API checks available stock when adding or updating cart quantities.

### Orders

| Method | Endpoint | Purpose |
| --- | --- | --- |
| `POST` | `/api/orders` | Place an order using the current cart |
| `GET` | `/api/orders` | List all orders |
| `GET` | `/api/orders/:id` | Get one order |

Order placement requires a non-empty cart and sufficient stock. The order model also rejects orders without items. The order, stock deductions, and cart clearing happen together in a MongoDB transaction. If an item is unavailable, the order fails without partially reducing stock.

## Error responses

Errors are returned as JSON, for example `{"message":"Product not found"}`. Invalid input or IDs return `400`, missing records return `404`, and stock conflicts return `409`.
