function calculateOrder(input) {
    const { subtotal, distance, rushHour, promoCode, tip } = input;

    let deliveryFee = 500;
    let category = 'standard';

    if (distance > 3) {
        deliveryFee += (distance - 3) * 150;
    }
    if (rushHour) {
        deliveryFee *= 1.5;
        category = 'rush_hour';
    }
    if (subtotal > 15000) {
        deliveryFee = 0;
        category = 'free_delivery';
    }

    const discount = promoCode === 'STUDENT10'
        ? subtotal * 0.1
        : 0;

    const tipAmount = subtotal * tip / 100;
    const total = subtotal + deliveryFee - discount + tipAmount;

    return {
        deliveryFee,
        discount,
        tipAmount,
        total,
        category
    };
}

module.exports = { calculateOrder };