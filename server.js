const http = require('http');
const fs = require('fs/promises');
const path = require('path');
const {
    addCalculation,
    getHistory,
    clearHistory
} = require('./lib/storage');
const { calculateOrder } = require('./lib/calculator');
const { validateOrder } = require('./lib/validate');
const {
    sendHtml,
    sendJson,
    readBody,
    parseQuery
} = require('./lib/http-utils');

const PORT = process.env.PORT || 3000;
const allowedMethods = {
    '/': 'GET',
    '/style.css': 'GET',
    '/food-bg.png': 'GET',
    '/calculate': 'POST',
    '/api/calculate': 'GET',
    '/about': 'GET',
    '/api/history': 'GET, DELETE',
    '/history': 'GET',
};

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

const server = http.createServer(async (req, res) => {
    const startTime = Date.now();

    res.on('finish', () => {
        const duration = Date.now() - startTime;

        console.log(
            `${new Date().toISOString()} ${req.method} ${req.url} ${res.statusCode} ${duration}ms`
        );
    });
    const url = new URL(req.url, 'http://localhost');

    try {
        if (req.method === 'GET' && url.pathname === '/') {
            const html = await fs.readFile(
                path.join(__dirname, 'public', 'index.html')
            );

            res.writeHead(200, {
                'Content-Type': 'text/html; charset=utf-8'
            });
            res.end(html);

        } else if (req.method === 'GET' && url.pathname === '/style.css') {
            const css = await fs.readFile(
                path.join(__dirname, 'public', 'style.css')
            );

            res.writeHead(200, {
                'Content-Type': 'text/css; charset=utf-8'
            });
            res.end(css);

        } else if (req.method === 'GET' && url.pathname === '/food-bg.png') {
            const image = await fs.readFile(
                path.join(__dirname, 'public', 'food-bg.png')
            );

            res.writeHead(200, {
                'Content-Type': 'image/png'
            });
            res.end(image);
        } else if (req.method === 'POST' && url.pathname === '/calculate') {
            const raw = await readBody(req);
            const validation = validateOrder(raw);

            if (!validation.ok) {
                let html = await fs.readFile(
                    path.join(__dirname, 'public', 'index.html'),
                    'utf8'
                );

                const errors = Object.values(validation.errors)
                    .map(error => `<li>${escapeHtml(error)}</li>`)
                    .join('');

                html = html.replace('<form', `
            <div class="errors">
                <h2>Validation errors</h2>
                <ul>${errors}</ul>
            </div>
            <form
        `);

                for (const field of ['subtotal', 'distance', 'promoCode', 'tip']) {
                    const pattern = new RegExp(
                        `(<input\\b[^>]*\\bname="${field}"[^>]*>)`
                    );

                    html = html.replace(pattern, (tag) => {
                        return tag.replace(/\svalue="[^"]*"/g, '')
                            .replace(/>$/, ` value="${escapeHtml(raw[field])}">`);
                    });
                }

                if (raw.rushHour === 'true') {
                    html = html.replace(
                        '<option value="true">',
                        '<option value="true" selected>'
                    );
                }

                return sendHtml(res, 400, html);
            }

            const input = validation.values;
            const result = calculateOrder(input);
            await addCalculation(input, result);

            return sendHtml(res, 200, `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport"
                  content="width=device-width, initial-scale=1.0">
            <title>Order Result</title>
            <link rel="stylesheet" href="/style.css">
        </head>
        <body>
            <main class="container">
                <h1>Order Result</h1>

                <p class="category ${result.category}">
                    ${result.category.replace(/_/g, ' ')}
                </p>

                <h2>Order details</h2>

                <p>Subtotal: ${input.subtotal.toFixed(2)} KZT</p>
                <p>Distance: ${input.distance} km</p>
                <p>Rush hour: ${input.rushHour ? 'Yes' : 'No'}</p>
                <p>Promo code: ${escapeHtml(input.promoCode || 'None')}</p>
                <p>Tip: ${input.tip}%</p>

                <h2>Calculation result</h2>

                <p>Delivery fee: ${result.deliveryFee.toFixed(2)} KZT</p>
                <p>Discount: ${result.discount.toFixed(2)} KZT</p>
                <p>Tip amount: ${result.tipAmount.toFixed(2)} KZT</p>

                <h2 class="total">
                    Total: ${result.total.toFixed(2)} KZT
                </h2>

                <a class="back-link" href="/">Calculate again</a>
                <p class="history-link">
                    <a href="/history">View calculation history</a>
                </p>
                
                <footer>
                    <p>Ulzhan Musakhan | Student ID: 252128</p>
                    <p>Variant 15 | Restaurant and Food Delivery</p>
                </footer>
            </main>
        </body>
        </html>
    `);

        } else if (req.method === 'GET' && url.pathname === '/api/calculate') {
            const raw = parseQuery(url);
            const validation = validateOrder(raw);

            if (!validation.ok) {
                return sendJson(res, 400, {
                    error: 'ValidationError',
                    details: validation.errors
                });
            }

            const input = validation.values;
            const result = calculateOrder(input);
            const record = await addCalculation(input, result);

            return sendJson(res, 200, {
                input,
                result,
                calculatedAt: record.createdAt
            });
        } else if (req.method === 'GET' && url.pathname === '/api/history') {
            const rawLimit = url.searchParams.get('limit') ?? '20';
            const limit = Number(rawLimit);

            if (rawLimit.trim() === '' ||
                !Number.isInteger(limit) ||
                limit < 1 ||
                limit > 100) {
                return sendJson(res, 400, {
                    error: 'ValidationError',
                    details: {
                        limit: 'Limit must be an integer between 1 and 100'
                    }
                });
            }

            const history = await getHistory(limit);

            return sendJson(res, 200, history);

        } else if (req.method === 'DELETE' && url.pathname === '/api/history') {
            await clearHistory();

            res.writeHead(204);
            return res.end();
        } else if (req.method === 'GET' && url.pathname === '/history') {
            const history = await getHistory(10);

            const items = history.map(record => `
        <div class="history-item">
            <p>Date: ${escapeHtml(record.createdAt)}</p>
            <p>Subtotal: ${record.input.subtotal.toFixed(2)} KZT</p>
            <p>Distance: ${record.input.distance} km</p>
            <p>Category: ${escapeHtml(record.result.category)}</p>
            <h3>Total: ${record.result.total.toFixed(2)} KZT</h3>
        </div>
    `).join('');

            return sendHtml(res, 200, `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Calculation History</title>
            <link rel="stylesheet" href="/style.css">
        </head>
        <body>
            <main class="container">
                <h1>Calculation History</h1>
                <p>Last 10 calculations</p>

                ${items || '<p>No calculations yet.</p>'}
                <p class="history-link">
                <a href="/">Calculate again</a>
                </p>
                <footer>
                    <p>Ulzhan Musakhan | Student ID: 252128</p>
                    <p>Variant 15 | Restaurant and Food Delivery</p>
                </footer>
            </main>
        </body>
        </html>
    `);

        } else if (req.method === 'GET' && url.pathname === '/about') {
            return sendHtml(res, 200, `
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport"
                  content="width=device-width, initial-scale=1.0">
            <title>About</title>
            <link rel="stylesheet" href="/style.css">
        </head>
        <body>
            <main class="container">
                <h1>About Project</h1>

                <p>Web Technologies 2 (Back End)</p>
                <p>Assignment 1</p>
                <p>Variant 15</p>
                <p>Restaurant and Food Delivery</p>

                <a class="back-link" href="/">Calculate again</a>
                <p class="history-link">
                    <a href="/history">View calculation history</a>
                </p>
                <footer>
                    <p>Ulzhan Musakhan | Student ID: 252128</p>
                    <p>Variant 15 | Restaurant and Food Delivery</p>
                </footer>
            </main>
        </body>
        </html>
    `);

        } else {
            const allowed = allowedMethods[url.pathname];

            if (allowed && !allowed.split(', ').includes(req.method)) {
                res.setHeader('Allow', allowed);

                if (url.pathname.startsWith('/api/')) {
                    return sendJson(res, 405, {
                        error: 'Method Not Allowed'
                    });
                }

                return sendHtml(res, 405, `
            <h1>405 Method Not Allowed</h1>
            <p>Allowed methods: ${allowed}</p>
            <a href="/">Go back</a>
            <footer>Ulzhan Musakhan | Student ID: 252128</footer>
        `);
            }

            if (url.pathname.startsWith('/api/')) {
                return sendJson(res, 404, {
                    error: 'Not Found'
                });
            }

            return sendHtml(res, 404, `
        <h1>404 Not Found</h1>
        <p>The requested page does not exist.</p>
        <a href="/">Go back</a>
        <footer>Ulzhan Musakhan | Student ID: 252128</footer>
    `);
        }

    } catch (error) {
        if (error.statusCode === 413) {
            return sendHtml(res, 413, `
        <h1>413 Payload Too Large</h1>
        <p>Request body must not exceed 10 KB.</p>
        <p class="history-link">
            <a href="/">Calculate again</a>
        </p>
        <footer>Ulzhan Musakhan | Student ID: 252128</footer>
    `);
        }
        console.error(error);

        res.writeHead(500, {
            'Content-Type': 'text/plain; charset=utf-8'
        });
        res.end('Internal Server Error');
    }
});

server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});