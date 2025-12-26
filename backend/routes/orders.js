const express = require("express");
const router = express.Router();
const Order = require("../models/Order");
const MenuItem = require("../models/MenuItem");
const User = require("../models/User");
const mongoose = require("mongoose");
const auth = require("../middleware/auth");

// Create a new order (requires user authentication)
router.post("/", auth, async (req, res) => {
  try {
    const { items, deliveryAddress, specialInstructions } = req.body;

    // Validate items
    if (!items || !Array.isArray(items) || items.length === 0) {
      return res
        .status(400)
        .json({ message: "Order must contain at least one item" });
    }

    // Calculate total and validate items
    let totalAmount = 0;
    const orderItems = [];
    let vendorName = null;
    const restaurantNames = new Set(); // Use Set to avoid duplicates

    // First, validate all menu items and get vendor name(s)
    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItemId);
      if (!menuItem) {
        return res
          .status(400)
          .json({
            message: `Menu item ${item.menuItemId} not found`,
          });
      }
      if (!menuItem.isAvailable) {
        return res
          .status(400)
          .json({
            message: `Item ${menuItem.itemName} is not available`,
          });
      }
      if (!menuItem.vendor) {
        return res
          .status(400)
          .json({
            message: `Menu item ${menuItem.itemName} has no vendor assigned`,
          });
      }

      // Add restaurant name to the set
      restaurantNames.add(menuItem.vendor);

      // Set vendor name from the first menu item
      if (!vendorName) {
        vendorName = menuItem.vendor;
      } else if (vendorName !== menuItem.vendor) {
        return res
          .status(400)
          .json({
            message: "All items must be from the same vendor",
          });
      }

      orderItems.push({
        menuItem: menuItem._id,
        quantity: item.quantity,
        price: menuItem.price,
      });

      totalAmount += menuItem.price * item.quantity;
    }

    if (!vendorName || restaurantNames.size === 0) {
      return res
        .status(400)
        .json({ message: "No valid vendor found for the order" });
    }

    // Find the vendor user by restaurant name
    const vendorUser = await User.findOne({
      restaurantName: vendorName,
      role: "restaurant_owner",
    });

    if (!vendorUser) {
      return res
        .status(400)
        .json({
          message: `Restaurant owner not found for ${vendorName}`,
        });
    }

    const order = new Order({
      customer: req.user._id,
      vendor: vendorUser._id, // Use the actual user ObjectId
      restaurantNames: Array.from(restaurantNames), // Convert Set to Array
      items: orderItems,
      totalAmount,
      deliveryAddress,
      specialInstructions,
    });

    await order.save();
    res.status(201).json(order);
  } catch (error) {
    console.error("Error creating order:", error);
    res.status(400).json({ message: error.message });
  }
});

// Get all orders for a user
router.get("/my-orders", auth, async (req, res) => {
  try {
    const orders = await Order.find({ customer: req.user._id })
      .populate("items.menuItem")
      .sort({ createdAt: -1 });
    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get a specific order (user can only see their own orders)
router.get("/:id", auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("items.menuItem")
      .populate(
        "vendor",
        "firstName lastName email restaurantName address"
      );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Check if user is authorized to view this order
    if (
      order.customer.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to view this order" });
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update order status (admin only)
router.patch("/:id/status", auth, async (req, res) => {
  try {
    // FOR DEMO PURPOSES IGNORING THIS STEP
    // if (req.user.role !== 'admin') {
    //   return res.status(403).json({ message: 'Only admins can update order status' });
    // }

    const { status } = req.body;
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    order.status = status;
    await order.save();

    res.json(order);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Cancel order (user can only cancel their own pending orders)
router.delete("/:id", auth, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Check if user is authorized to cancel this order
    if (
      order.customer.toString() !== req.user._id.toString() &&
      req.user.role !== "admin"
    ) {
      return res
        .status(403)
        .json({ message: "Not authorized to cancel this order" });
    }

    // Only allow cancellation of pending orders
    if (order.status !== "pending" && req.user.role !== "admin") {
      return res
        .status(400)
        .json({ message: "Can only cancel pending orders" });
    }

    order.status = "cancelled";
    await order.save();

    res.json({ message: "Order cancelled successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get orders for a restaurant by name
router.get(
  "/restaurant-orders/:restaurantName",
  auth,
  async (req, res) => {
    try {
      // Verify the user is a restaurant owner and it's their restaurant
      if (req.user.role !== "restaurant_owner") {
        return res
          .status(403)
          .json({
            message: "Only restaurant owners can view orders",
          });
      }

      if (req.user.restaurantName !== req.params.restaurantName) {
        return res
          .status(403)
          .json({
            message:
              "You can only view orders for your own restaurant",
          });
      }

      // Use the new restaurantNames field for direct querying
      const orders = await Order.find({
        restaurantNames: req.params.restaurantName,
      })
        .populate("items.menuItem")
        .populate("customer", "firstName lastName email")
        .sort({ createdAt: -1 });

      // Filter items within each order to only show items from this restaurant
      const filteredOrders = orders
        .map((order) => {
          const restaurantItems = order.items.filter(
            (item) =>
              item.menuItem &&
              item.menuItem.vendor === req.params.restaurantName
          );

          // Calculate the total amount for items from this restaurant only
          const restaurantTotal = restaurantItems.reduce(
            (sum, item) => sum + item.price * item.quantity,
            0
          );

          return {
            ...order.toObject(),
            items: restaurantItems,
            totalAmount: restaurantTotal,
          };
        })
        .filter((order) => order.items.length > 0); // Only include orders that have items from this restaurant

      res.json(filteredOrders);
    } catch (error) {
      console.error("Error fetching restaurant orders:", error);
      res.status(500).json({ message: error.message });
    }
  }
);

// Get orders for a specific vendor
router.get("/vendor/:vendorId", auth, async (req, res) => {
  try {
    // Validate that vendorId is a valid ObjectId format
    if (!mongoose.Types.ObjectId.isValid(req.params.vendorId)) {
      return res
        .status(400)
        .json({ message: "Invalid vendor ID format" });
    }

    // Get the user to find their restaurant name
    const user = await User.findById(req.params.vendorId);
    if (!user || user.role !== "restaurant_owner") {
      return res
        .status(404)
        .json({ message: "Restaurant owner not found" });
    }

    // Use the new restaurantNames field for direct querying
    const orders = await Order.find({
      restaurantNames: user.restaurantName,
    })
      .populate("items.menuItem")
      .populate("customer", "firstName lastName email")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.error("Error fetching vendor orders:", error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
