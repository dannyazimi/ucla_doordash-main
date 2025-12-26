const mongoose = require('mongoose');

const menuItemSchema = new mongoose.Schema({
    itemName: {
        type: String,
        required: true,
        trim: true
    },
    price: {
        type: Number,
        required: true,
        min: 0
    },
    category: {
        type: String,
        required: true,
        enum: ['drink', 'entree', 'dessert', 'snack', 'vegan', 'other']
    },
    ingredients: {
        type: [String],
        required: true
    },
    prepTime: {
        type: String,
        required: true
    },
    vendor: {
        type: String,
        required: true,
        trim: true
    },
    isAvailable: {
        type: Boolean,
        default: true
    },
    imageUrl: {
        type: String,
        default: '/images/placeholder-food.jpg'
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('MenuItem', menuItemSchema);
