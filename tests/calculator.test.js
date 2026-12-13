const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateOrder } = require('../lib/calculator');

test('Calculates a standard order', () => {
    const result = calculateOrder({
        subtotal: 5000,
        distance: 2,
        rushHour: false,
        promoCode: '',
        tip: 0
    });

    assert.deepStrictEqual(result, {
        deliveryFee: 500,
        discount: 0,
        tipAmount: 0,
        total: 5500,
        category: 'standard'
    });
});

test('Calculates rush hour order with discount and tip', () => {
    const result = calculateOrder({
        subtotal: 10000,
        distance: 5,
        rushHour: true,
        promoCode: 'STUDENT10',
        tip: 5
    });

    assert.deepStrictEqual(result, {
        deliveryFee: 1200,
        discount: 1000,
        tipAmount: 500,
        total: 10700,
        category: 'rush_hour'
    });
});

test('Calculates delivery at exactly 3 km', () => {
    const result = calculateOrder({
        subtotal: 5000,
        distance: 3,
        rushHour: false,
        promoCode: '',
        tip: 0
    });

    assert.deepStrictEqual(result, {
        deliveryFee: 500,
        discount: 0,
        tipAmount: 0,
        total: 5500,
        category: 'standard'
    });
});

test('Calculates delivery above 3 km', () => {
    const result = calculateOrder({
        subtotal: 5000,
        distance: 3.1,
        rushHour: false,
        promoCode: '',
        tip: 0
    });

    assert.deepStrictEqual(result, {
        deliveryFee: 515,
        discount: 0,
        tipAmount: 0,
        total: 5515,
        category: 'standard'
    });
});

test('Charges delivery at exactly 15000 KZT', () => {
    const result = calculateOrder({
        subtotal: 15000,
        distance: 2,
        rushHour: false,
        promoCode: '',
        tip: 0
    });

    assert.deepStrictEqual(result, {
        deliveryFee: 500,
        discount: 0,
        tipAmount: 0,
        total: 15500,
        category: 'standard'
    });
});

test('Provides free delivery above 15000 KZT during rush hour', () => {
    const result = calculateOrder({
        subtotal: 15001,
        distance: 5,
        rushHour: true,
        promoCode: '',
        tip: 0
    });

    assert.deepStrictEqual(result, {
        deliveryFee: 0,
        discount: 0,
        tipAmount: 0,
        total: 15001,
        category: 'free_delivery'
    });
});