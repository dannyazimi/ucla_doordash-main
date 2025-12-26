const express = require('express');
const router = express.Router();
const MenuItem = require('../models/MenuItem');

// Get all menu items
router.get('/', async (req, res) => {
    try {
        const menuItems = await MenuItem.find();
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

// Get menu items by vendor
router.get('/vendor/:vendor', async (req, res) => {
    try {
        const menuItems = await MenuItem.find({ vendor: req.params.vendor });
        res.json(menuItems);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router; 