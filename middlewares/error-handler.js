function errorHandler(err, req, res, next) {
    console.log('ERROR CODE:', err.code);
    console.log('ERROR STATUS:', err.status);
    if (res.headersSent) {
        return next(err);
    }
    const databaseErrors = {
        '23505': ['Conflict', 'Duplicate record'],
        '23503': ['Conflict', 'Record is referenced'],
        '23001': ['Conflict', 'Record is referenced'],
        '23514': ['ValidationError', 'Invalid value'],
        '22P02': ['ValidationError', 'Invalid input']
    };

    if (Object.hasOwn(databaseErrors, err.code)) {
        console.error(err.message);

        const [code, message] = databaseErrors[err.code];

        err.code = code;
        err.message = message;
    }
    const statuses = {
        ValidationError: 400,
        NotFound: 404,
        Conflict: 409,
        '23505': 409,
        '23503': 409,
        '23514': 400
    };

    const status = err.status || statuses[err.code] || 500;

    const message = status === 500
        ? 'Internal Server Error'
        : err.message;

    if (status === 500) {
        console.error(err.stack);
    }

    if (req.originalUrl.startsWith('/api/')) {
        return res.status(status).json({
            error: status === 500
                ? 'InternalServerError'
                : err.code || 'ValidationError',
            message,
            fields: err.fields
        });
    }
    if (res.locals.form && (status === 400 || status === 409)) {
        return res.status(status).render('menu-items/form', {
            ...res.locals.form,
            errors: err.fields || { general: message }
        });
    }
    return res.status(status).render('error', {
        status,
        message
    });
}

module.exports = errorHandler;