const assert = require('node:assert/strict');
const { randomUUID } = require('node:crypto');
const pool = require('./pool');
const repository = require('../models/menu-items.repository');

async function main() {
    const id = 'a1b2c3d4-0000-4000-8000-000000000001';
    const email = 'rollback-' + randomUUID() + '@example.com';

    try {
        await assert.rejects(
            repository.createOrderItem(id, email, -1),
            { code: '23514' }
        );

        const result = await pool.query(
            'SELECT COUNT(*) FROM orders WHERE customer_email = $1',
            [email]
        );

        assert.equal(Number(result.rows[0].count), 0);
        console.log('ROLLBACK OK: no order was saved.');
    } finally {
        await pool.end();
    }
}

main().catch(error => {
    console.error(error);
    process.exitCode = 1;
});