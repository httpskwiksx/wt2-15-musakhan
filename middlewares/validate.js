function validate(schema) {
    return (req, res, next) => {
        const errors = {};
        const values = {};

        for (const [field, rules] of Object.entries(schema)) {
            let value = req.body?.[field];

            if (typeof value === 'string') {
                value = value.trim();
            }

            if (value == null || value === '') {
                if (rules.required) {
                    errors[field] = `${field} is required`;
                }

                continue;
            }

            if (rules.type === 'string') {
                if (typeof value !== 'string') {
                    errors[field] = `${field} must be a string`;
                    continue;
                }
            }

            if (rules.type === 'number' || rules.type === 'integer') {
                if (typeof value !== 'string' && typeof value !== 'number') {
                    errors[field] = `${field} must be a number`;
                    continue;
                }

                value = Number(value);

                if (!Number.isFinite(value)) {
                    errors[field] = `${field} must be a number`;
                    continue;
                }

                if (rules.type === 'integer' && !Number.isInteger(value)) {
                    errors[field] = `${field} must be an integer`;
                    continue;
                }
            }

            if (rules.type === 'date') {
                if (typeof value !== 'string' || isNaN(Date.parse(value))) {
                    errors[field] = `${field} must be a valid date`;
                    continue;
                }
            }

            if (rules.type === 'enum') {
                if (!rules.values.includes(value)) {
                    errors[field] = `${field} has an invalid value`;
                    continue;
                }
            }

            if (rules.type === 'boolean') {
                if (value === 'true' || value === true) {
                    value = true;
                } else if (value === 'false' || value === false) {
                    value = false;
                } else {
                    errors[field] = `${field} must be true or false`;
                    continue;
                }
            }
            const size = typeof value === 'string'
                ? value.length
                : value;

            if (rules.min !== undefined && size < rules.min) {
                errors[field] = `${field} must be at least ${rules.min}`;
                continue;
            }

            if (rules.max !== undefined && size > rules.max) {
                errors[field] = `${field} must be at most ${rules.max}`;
                continue;
            }
            values[field] = value;
        }

        if (Object.keys(errors).length > 0) {
            const error = new Error('Validation failed');
            error.status = 400;
            error.fields = errors;

            return next(error);
        }

        req.validated = values;
        next();
    };
}

module.exports = validate;