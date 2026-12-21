const { categories } = require('../services/menu-items.service');

const menuItemSchema = {
    name: {
        type: 'string',
        required: true,
        min: 2,
        max: 100
    },
    category: {
        type: 'enum',
        required: true,
        values: categories
    },
    price: {
        type: 'number',
        required: true,
        min: 0.01
    },
    weightG: {
        type: 'integer',
        required: true,
        min: 1
    },
    isVegetarian: {
        type: 'boolean',
        required: true
    },
    available: {
        type: 'boolean',
        required: true
    }
};

module.exports = menuItemSchema;