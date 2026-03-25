# CampusCart

A simple MERN stack eCommerce web application built for a 3rd-year BTech project.

## Tech Stack

- Frontend: React.js with Vite and CSS
- Backend: Node.js with Express
- Database: MongoDB with Mongoose
- Authentication: JWT

## Features

- User registration and login
- JWT-based protected routes
- Home page with featured products
- Product listing with search and category filters
- Product details page
- Cart management
- Checkout with dummy payment options
- Order history page
- Admin panel for add, edit, and delete product operations

## Folder Structure

```text
ecommorce/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── data/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── .gitignore
└── README.md
```

## Database Collections

### Users

- `name`
- `email`
- `password`
- `isAdmin`

### Products

- `name`
- `description`
- `price`
- `category`
- `image`
- `countInStock`
- `featured`

### Cart

- `user`
- `items`
  - `product`
  - `name`
  - `image`
  - `price`
  - `quantity`

### Orders

- `user`
- `items`
  - `product`
  - `name`
  - `image`
  - `price`
  - `quantity`
- `shippingAddress`
  - `fullName`
  - `phone`
  - `address`
  - `city`
  - `postalCode`
- `paymentMethod`
- `totalAmount`
- `status`
- `isPaid`

## Main API Routes

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/profile`
- `GET /api/products`
- `GET /api/products/categories`
- `GET /api/products/:id`
- `POST /api/products`
- `PUT /api/products/:id`
- `DELETE /api/products/:id`
- `GET /api/cart`
- `POST /api/cart`
- `PUT /api/cart/:productId`
- `DELETE /api/cart/:productId`
- `DELETE /api/cart`
- `POST /api/orders`
- `GET /api/orders/my-orders`
- `GET /api/orders/admin/all`

## Demo Credentials

- Admin: `admin@example.com` / `admin123`
- User: `user@example.com` / `user123`

## Setup Steps

### 1. Backend Setup

```bash
cd backend
copy .env.example .env
npm install
npm run seed
npm run dev
```

### 2. Frontend Setup

```bash
cd frontend
copy .env.example .env
npm install
npm run dev
```

### 3. Run the Project

- Backend runs on `http://localhost:5000`
- Frontend runs on `http://localhost:5173`
- Make sure MongoDB is running locally before starting the backend

## Notes

- The cart, checkout, and orders pages are protected for logged-in users.
- The admin panel is available only to admin users.
- Product data is seeded from `backend/data/sampleProducts.js`.
