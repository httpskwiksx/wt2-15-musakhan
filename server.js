const http = require('http');
const fs = require('fs/promises');
const path = require('path');

const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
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

        } else {
            res.writeHead(404, {
                'Content-Type': 'text/html; charset=utf-8'
            });
            res.end('<h1>404 Not Found</h1>');
        }

    } catch (error) {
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