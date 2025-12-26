require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const morgan = require("morgan");
const path = require("path");

const app = express();

// Connect to MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("Connected to MongoDB"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Middleware
app.use(cors()); // Allow all origins in development
app.use(express.json());
app.use(morgan("dev"));

// Special handling for Stripe webhook
app.use("/api/payment/webhook", express.raw({ type: "application/json" }));

// Routes
const menuRoutes = require("./routes/menu");
const authRoutes = require("./routes/auth");
const orderRoutes = require("./routes/orders");
const earningsRoutes = require("./routes/earnings");
const cartRoutes = require("./routes/cart");
const paymentRoutes = require("./routes/payment");
const reviewRoutes = require("./routes/review");

app.use("/api/menu-items", menuRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/earnings", earningsRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/reviews", reviewRoutes);

// Root route
app.get("/", (req, res) => {
  res.send("Backend is working!");
});

// Error handling
app.use((err, req, res, next) => {
  console.error("Error occurred:", err.message);
  res.status(500).json({ error: "Something went wrong!" });
});

// Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
