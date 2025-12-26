const express = require("express");
const { faker } = require("@faker-js/faker");

const router = express.Router();
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const auth = require("../middleware/auth");
const Order = require("../models/Order");
const MenuItem = require("../models/MenuItem");
const User = require("../models/User");

router.post("/create-checkout-session", auth, async (req, res) => {
  try {
    const { items, total, deliveryAddress } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: "Invalid items" });
    }

    if (!total || typeof total !== "number" || total <= 0) {
      return res.status(400).json({ error: "Invalid total amount" });
    }

    // Get restaurant names from menu items
    const restaurantNames = new Set();
    let vendorName = null;

    for (const item of items) {
      const menuItem = await MenuItem.findById(item.id);
      if (menuItem && menuItem.vendor) {
        restaurantNames.add(menuItem.vendor);
        if (!vendorName) {
          vendorName = menuItem.vendor;
        }
      }
    }

    // Find the vendor user by restaurant name
    let vendorUser = null;
    if (vendorName) {
      vendorUser = await User.findOne({
        restaurantName: vendorName,
        role: "restaurant_owner",
      });
    }

    // Create order record
    const order = await Order.create({
      customer: req.user._id,
      vendor: vendorUser ? vendorUser._id : req.user._id, // Fallback to customer if vendor not found
      restaurantNames: Array.from(restaurantNames),
      items: items.map((item) => ({
        menuItem: item.id,
        quantity: item.quantity,
        price: item.price,
      })),
      totalAmount: total,
      status: "pending",
      deliveryAddress: req.user.address,
      deliveryUser: {
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        phoneNumber: faker.phone.number().split(" ")[0],
      },
    });

    // Create Stripe checkout session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      customer_email: req.user.email,
      line_items: items.map((item) => ({
        price_data: {
          currency: "usd",
          product_data: {
            name: item.name,
            ...(item.description && {
              description: item.description,
            }),
          },
          unit_amount: Math.round(item.price * 100),
        },
        quantity: item.quantity,
      })),
      mode: "payment",
      success_url: `${
        process.env.FRONTEND_URL || "http://localhost:5173"
      }/success?session_id={CHECKOUT_SESSION_ID}&order_id=${
        order._id
      }`,
      cancel_url: `${
        process.env.FRONTEND_URL || "http://localhost:5173"
      }/cart`,
      metadata: {
        orderId: order._id.toString(),
      },
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error("Checkout session error:", error);
    res.status(500).json({ error: error.message });
  }
});

// Webhook to handle successful payments
router.post(
  "/webhook",
  express.raw({ type: "application/json" }),
  async (req, res) => {
    const sig = req.headers["stripe-signature"];
    let event;

    try {
      event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        process.env.STRIPE_WEBHOOK_SECRET
      );
    } catch (err) {
      console.error("Webhook Error:", err.message);
      return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;

      try {
        // Update order status
        const order = await Order.findOne({
          stripeSessionId: session.id,
        });
        if (order) {
          order.status = "confirmed";
          order.paymentStatus = "completed";
          order.paymentDetails = {
            stripePaymentId: session.payment_intent,
            amount: session.amount_total / 100, // Convert from cents
            currency: session.currency,
          };
          await order.save();
        }
      } catch (err) {
        console.error("Error updating order:", err);
        return res
          .status(500)
          .json({ error: "Error updating order" });
      }
    }

    res.json({ received: true });
  }
);

module.exports = router;
