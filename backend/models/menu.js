const express = require('express');
const router = express.Router();
const MenuItem = require('../models/MenuItem');
const User = require('../models/User');


router.post('/', async (req, res) => {
    try {
        const { itemName, price, category, ingredients, prepTime, vendor } = req.body;

        const user = await User.findById(vendor);
        if (!user || user.role !== 'store-owner') {
            return res.status(403).json({ error: 'Only store-owners can add menu items.' });
        }

        const newItem = new MenuItem({
            itemName,
            price,
            category,
            ingredients,
            prepTime,
            vendor
        });

        const savedItem = await newItem.save();
        res.status(201).json(savedItem);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = router;
