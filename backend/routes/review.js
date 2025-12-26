const express = require("express");
const router = express.Router();
const Review = require("../models/Review");

// Create a new review
router.post("/", async (req, res) => {
    try {
        const { reviewer, menuItem, rating, comment } = req.body;

        const review = new Review({ reviewer, menuItem, rating, comment });
        await review.save();

        res.status(201).json(review);
    } catch (err) {
        console.error("Review creation error:", err);
        res.status(400).json({ message: err.message });
    }
});

// Get all reviews for a specific menu item
router.get("/:menuItemId", async (req, res) => {
    try {
        const reviews = await Review.find({ menuItem: req.params.menuItemId })
            .populate("reviewer", "firstName lastName")
            .sort({ createdAt: -1 });

        res.json(reviews);
    } catch (err) {
        console.error("Fetch reviews error:", err);
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
