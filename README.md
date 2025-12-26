# BruinDash – UCLA DoorDash Clone

A full-stack food ordering platform built with the **MERN stack + Stripe**, tailored for UCLA students. It supports user accounts, restaurant management, ordering, reviews, payments, and analytics.

---

## Features

### General Users
- Browse menu items by category or restaurant
- Add items to cart and checkout with Stripe
- View order history and order details
- Leave reviews and ratings

### Restaurant Owners
- Add/edit/delete menu items
- View incoming orders and manage them
- Generate monthly earnings PDF reports

---

## Tech Stack

| Layer      | Technology                         |
|------------|------------------------------------|
| Frontend   | React, React Router, Tailwind CSS  |
| Backend    | Node.js, Express.js                |
| Database   | MongoDB + Mongoose                 |
| Auth       | JWT (with role-based access)       |
| Payments   | Stripe                             |
| Reporting  | PDFKit, Moment.js                  |
| Validation | express-validator                  |
| Dev Tools  | Vite, Nodemon, Morgan, CORS        |

---

## Folder Structure

```
ucla_doordash/
|-- backend/
|   |-- middleware/
|   |-- models/
|   |-- routes/
|   |-- seed/
|   |-- server.js
|    -- package.json
|-- frontend/
|   |-- pages/
|   |-- context/
|   |-- App.jsx
|   |-- main.jsx
|   |-- config.js
|   |-- index.css
|    -- package.json
```

---

## Environment Setup

### Backend `.env`

```env
PORT=4000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=your_stripe_secret_key
STRIPE_WEBHOOK_SECRET=your_webhook_secret
FRONTEND_URL=http://localhost:5173
```

### Frontend `.env`

```env
VITE_API_URL=http://localhost:4000
```

---

## Getting Started

### Backend

```bash
cd backend
npm install
npm run dev
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## Frontend Routes

| Path                | Component             | Access            |
|---------------------|-----------------------|-------------------|
| `/`                 | MenuPage              | Public            |
| `/login`, `/signup` | Auth Pages            | Public            |
| `/cart`             | CartPage              | Public            |
| `/success`          | SuccessPage           | Post-checkout     |
| `/profile`          | ProfilePage           | Logged-in Users   |
| `/orders`           | OrdersPage            | Logged-in Users   |
| `/orders/:id`       | OrderDetailPage       | Logged-in Users   |
| `/business-profile` | BusinessProfilePage   | Restaurant Owners |

---

## API Endpoints

### Auth
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me
- PUT /api/auth/profile
- GET /api/auth/me/reviews

### Menu Items
- GET /api/menu-items/
- POST /api/menu-items/
- PATCH /api/menu-items/:id
- DELETE /api/menu-items/:id
- GET /api/menu-items/:id/reviews
- POST /api/menu-items/:id/reviews

### Cart
- GET /api/cart
- POST /api/cart/add
- PUT /api/cart/update
- DELETE /api/cart/remove/:id
- DELETE /api/cart

### Orders
- POST /api/orders/
- GET /api/orders/my-orders
- GET /api/orders/:id
- PATCH /api/orders/:id/status
- DELETE /api/orders/:id
- GET /api/orders/restaurant-orders/:restaurantName

### Payment
- POST /api/payment/create-checkout-session
- POST /api/payment/webhook

### Earnings/Spending
- GET /api/earnings/monthly-pdf

---

## Reports & Analytics

- Restaurant Owners receive monthly earnings reports in downloadable PDF format.
- Users receive spending summaries.
- Reports include total sales, average order value, item breakdown, and more.

---

## Future Enhancements

- Admin dashboard UI
- Order status notifications
- Image uploads for menu items
- Role management via dashboard

---

## Authors

- Arine Kim
- Heschel Fernando
- Willie Wen
- Sam Kim
- Nav ver Bhangal
- Danny Azimi

---

## License
Copyright © 2025 UCLA BruinDash Project Team. All rights reserved.

This project and its contents are protected by copyright law. No part of this project may be reproduced, distributed, or used in any manner without the express written permission of the copyright holders.

This codebase is intended for academic or internal presentation purposes only. Commercial use is strictly prohibited.
