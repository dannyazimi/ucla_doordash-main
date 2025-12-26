const express = require('express');
const mongoose = require('mongoose');
const router = express.Router();
const MenuItem = require('../models/MenuItem');
const Review = require('../models/Review');
const auth = require('../middleware/auth');

// Get all menu items
router.get('/', async (req, res) => {
  try {
    const menuItems = await MenuItem.find();
    res.json(menuItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get menu items by vendor (restaurant name)
router.get('/vendor/:vendor', async (req, res) => {
  try {
    const menuItems = await MenuItem.find({ vendor: req.params.vendor });
    res.json(menuItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get menu items by category
router.get('/category/:category', async (req, res) => {
  try {
    const menuItems = await MenuItem.find({ category: req.params.category });
    res.json(menuItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get a single menu item
router.get('/:id', async (req, res) => {
  try {
    const menuItem = await MenuItem.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }
    res.json(menuItem);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Create a new menu item (requires authentication)
router.post('/', auth, async (req, res) => {
  try {
    // Verify that the user is a restaurant owner
    if (req.user.role !== 'restaurant_owner') {
      return res.status(403).json({ message: 'Only restaurant owners can add menu items' });
    }

    // Use the restaurant name from the authenticated user
    const menuItem = new MenuItem({
      itemName: req.body.itemName,
      price: req.body.price,
      category: req.body.category,
      ingredients: req.body.ingredients,
      prepTime: req.body.prepTime,
      vendor: req.user.restaurantName, // Use restaurant name instead of user ID
      isAvailable: req.body.isAvailable !== undefined ? req.body.isAvailable : true,
      imageUrl: req.body.imageUrl
    });

    const newMenuItem = await menuItem.save();
    res.status(201).json(newMenuItem);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Update a menu item (requires authentication)
router.patch('/:id', auth, async (req, res) => {
  try {
    // Verify that the user is a restaurant owner
    if (req.user.role !== 'restaurant_owner') {
      return res.status(403).json({ message: 'Only restaurant owners can update menu items' });
    }

    const menuItem = await MenuItem.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    // Check if the menu item belongs to the authenticated user's restaurant
    if (menuItem.vendor !== req.user.restaurantName) {
      return res.status(403).json({ message: 'You can only update your own restaurant\'s menu items' });
    }

    Object.keys(req.body).forEach(key => {
      if (key !== 'vendor') { // Don't allow changing the vendor
        menuItem[key] = req.body[key];
      }
    });

    const updatedMenuItem = await menuItem.save();
    res.json(updatedMenuItem);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// Delete a menu item (requires authentication)
router.delete('/:id', auth, async (req, res) => {
  try {
    // Verify that the user is a restaurant owner
    if (req.user.role !== 'restaurant_owner') {
      return res.status(403).json({ message: 'Only restaurant owners can delete menu items' });
    }

    const menuItem = await MenuItem.findById(req.params.id);
    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    // Check if the menu item belongs to the authenticated user's restaurant
    if (menuItem.vendor !== req.user.restaurantName) {
      return res.status(403).json({ message: 'You can only delete your own restaurant\'s menu items' });
    }

    await menuItem.deleteOne();
    res.json({ message: 'Menu item deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// ============================================================================
// REVIEW ENDPOINTS
// ============================================================================

// Create a review for a menu item (requires authentication)
router.post('/:id/reviews', auth, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const menuItemId = req.params.id;

    // Validate input
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Check if menu item exists
    const menuItem = await MenuItem.findById(menuItemId);
    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    // Check if user already reviewed this menu item
    const existingReview = await Review.findOne({
      reviewer: req.user._id,
      menuItem: menuItemId
    });

    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this menu item' });
    }

    // Create new review
    const review = new Review({
      reviewer: req.user._id,
      menuItem: menuItemId,
      rating: rating,
      comment: comment || ''
    });

    const savedReview = await review.save();
    
    // Populate reviewer information for response
    await savedReview.populate('reviewer', 'firstName lastName');

    res.status(201).json({
      message: 'Review created successfully',
      review: savedReview
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already reviewed this menu item' });
    }
    res.status(500).json({ message: error.message });
  }
});

// Get all reviews for a menu item
router.get('/:id/reviews', async (req, res) => {
  try {
    const menuItemId = req.params.id;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Check if menu item exists
    const menuItem = await MenuItem.findById(menuItemId);
    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    // Get reviews with pagination
    const reviews = await Review.find({ menuItem: menuItemId })
      .populate('reviewer', 'firstName lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Get total count for pagination
    const totalReviews = await Review.countDocuments({ menuItem: menuItemId });

    // Calculate average rating
    const ratingStats = await Review.getAverageRating(menuItemId);

    res.json({
      reviews,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalReviews / limit),
        totalReviews,
        hasNextPage: page < Math.ceil(totalReviews / limit),
        hasPrevPage: page > 1
      },
      ratingStats: {
        averageRating: Math.round(ratingStats.averageRating * 10) / 10, // Round to 1 decimal
        totalReviews: ratingStats.totalReviews
      }
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Update a review (requires authentication - only reviewer can update)
router.patch('/:id/reviews/:reviewId', auth, async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const { id: menuItemId, reviewId } = req.params;

    // Validate input
    if (rating && (rating < 1 || rating > 5)) {
      return res.status(400).json({ message: 'Rating must be between 1 and 5' });
    }

    // Find the review
    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if review belongs to the authenticated user
    if (review.reviewer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only update your own reviews' });
    }

    // Check if review is for the correct menu item
    if (review.menuItem.toString() !== menuItemId) {
      return res.status(400).json({ message: 'Review does not belong to this menu item' });
    }

    // Update review
    if (rating) review.rating = rating;
    if (comment !== undefined) review.comment = comment;

    const updatedReview = await review.save();
    await updatedReview.populate('reviewer', 'firstName lastName');

    res.json({
      message: 'Review updated successfully',
      review: updatedReview
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Delete a review (requires authentication - only reviewer can delete)
router.delete('/:id/reviews/:reviewId', auth, async (req, res) => {
  try {
    const { reviewId } = req.params;

    // Find the review
    const review = await Review.findById(reviewId);
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }

    // Check if review belongs to the authenticated user
    if (review.reviewer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'You can only delete your own reviews' });
    }

    await review.deleteOne();

    res.json({ message: 'Review deleted successfully' });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Get review statistics for a menu item
router.get('/:id/reviews/stats', async (req, res) => {
  try {
    const menuItemId = req.params.id;

    // Check if menu item exists
    const menuItem = await MenuItem.findById(menuItemId);
    if (!menuItem) {
      return res.status(404).json({ message: 'Menu item not found' });
    }

    // Get rating distribution
    const ratingDistribution = await Review.aggregate([
      { $match: { menuItem: new mongoose.Types.ObjectId(menuItemId) } },
      {
        $group: {
          _id: '$rating',
          count: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Get average rating and total reviews
    const ratingStats = await Review.getAverageRating(menuItemId);

    // Format rating distribution
    const distribution = {};
    for (let i = 1; i <= 5; i++) {
      distribution[i] = 0;
    }
    ratingDistribution.forEach(item => {
      distribution[item._id] = item.count;
    });

    res.json({
      averageRating: Math.round(ratingStats.averageRating * 10) / 10,
      totalReviews: ratingStats.totalReviews,
      ratingDistribution: distribution
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router; 