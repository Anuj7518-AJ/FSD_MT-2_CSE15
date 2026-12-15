# 🛒 E-Commerce Management System

A backend-based E-Commerce Management System developed using **Node.js, Express.js, and MongoDB**. This project provides RESTful APIs for product management, shopping cart operations, and order processing.

## 📌 Project Overview

The E-Commerce Management System is designed to simplify online shopping operations by allowing users to manage products, add items to a shopping cart, and place orders.

The application follows a REST API architecture and uses MongoDB to store product, cart, and order information.

## ✨ Features

- Add new products
- View all available products
- Retrieve product details by ID
- Update product information
- Delete products
- Add products to shopping cart
- View cart items
- Update cart quantities
- Remove products from cart
- Place customer orders
- Retrieve all orders
- Retrieve a specific order
- Automatically update product stock after order placement
- MongoDB database integration

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime environment |
| Express.js | Backend web framework |
| MongoDB | NoSQL database |
| Mongoose | MongoDB object modeling |
| dotenv | Environment variable management |
| CORS | Cross-origin resource sharing |
| Nodemon | Automatic server restart during development |
| Git & GitHub | Version control and project hosting |

## 📂 Project Structure

```text
Ecommerce-Management/
│
├── models/
│   ├── Product.js
│   ├── Cart.js
│   └── Order.js
│
├── routes/
│   ├── productRoutes.js
│   ├── cartRoutes.js
│   └── orderRoutes.js
│
├── test/
├── utils/
│
├── .env
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
