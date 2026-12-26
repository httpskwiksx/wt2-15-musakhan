const app = require('./app');
const pool = require('./db/pool');

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});

function shutdown() {
    server.close(async () => {
        await pool.end();
    });
}

process.once('SIGINT', shutdown);
process.once('SIGTERM', shutdown);