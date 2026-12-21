const { calculateOrder } = require('../lib/calculator');
const { validateOrder } = require('../lib/validate');
const { addCalculation } = require('../lib/storage');

function show(req, res) {
    res.render('calculator', {
        title: 'Food Delivery Calculator',
        values: {},
        errors: {},
        result: null
    });
}

async function calculate(req, res) {
    const validation = validateOrder(req.body);

    if (!validation.ok) {
        return res.status(400).render('calculator', {
            title: 'Food Delivery Calculator',
            values: req.body,
            errors: validation.errors,
            result: null
        });
    }

    const input = validation.values;
    const result = calculateOrder(input);

    await addCalculation(input, result);

    res.render('calculator', {
        title: 'Food Delivery Calculator',
        values: req.body,
        errors: {},
        result
    });
}

async function calculateApi(req, res) {
    const validation = validateOrder(req.query);

    if (!validation.ok) {
        return res.status(400).json({
            error: 'ValidationError',
            details: validation.errors
        });
    }

    const input = validation.values;
    const result = calculateOrder(input);
    const record = await addCalculation(input, result);

    res.json({
        input,
        result,
        calculatedAt: record.createdAt
    });
}

module.exports = {
    show,
    calculate,
    calculateApi
};