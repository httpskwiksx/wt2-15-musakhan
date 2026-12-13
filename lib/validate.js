function validateOrder(raw) {
    const errors = {};

    const subtotal = String(raw.subtotal ?? '').trim() === ''
        ? NaN : Number(raw.subtotal);

    const distance = String(raw.distance ?? '').trim() === ''
        ? NaN : Number(raw.distance);

    const tip = String(raw.tip ?? '').trim() === ''
        ? NaN : Number(raw.tip);

    if (raw.subtotal == null ||
        String(raw.subtotal).trim() === '' ||
        !Number.isFinite(subtotal) ||
        subtotal < 0.01 ||
        Math.abs(subtotal * 100 - Math.round(subtotal * 100)) > 0.000001) {
        errors.subtotal = 'Subtotal must be at least 0.01 with up to two decimal places';
    }

    if (raw.distance == null || String(raw.distance).trim() === '' ||
        !Number.isFinite(distance) || distance < 0) {
        errors.distance = 'Distance must be 0 or greater';
    }

    if (raw.rushHour !== 'true' && raw.rushHour !== 'false') {
        errors.rushHour = 'Rush hour must be true or false';
    }

    const promoCode = raw.promoCode ?? '';

    if (promoCode !== '' && promoCode !== 'STUDENT10') {
        errors.promoCode = 'Invalid promo code';
    }

    if (raw.tip == null || String(raw.tip).trim() === '' ||
        !Number.isFinite(tip) || tip < 0 || tip > 100) {
        errors.tip = 'Tip must be between 0 and 100';
    }

    const ok = Object.keys(errors).length === 0;

    return {
        ok,
        values: ok ? {
            subtotal,
            distance,
            rushHour: raw.rushHour === 'true',
            promoCode,
            tip
        } : {},
        errors
    };
}

module.exports = { validateOrder };