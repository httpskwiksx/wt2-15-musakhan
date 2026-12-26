const pool = require('../db/pool');

function mapItem(row) {
    if (!row) return null;

    return {
        id: row.id,
        name: row.name,
        category: row.category,
        price: Number(row.price),
        weightG: row.weight_g,
        isVegetarian: row.is_vegetarian,
        available: row.available,
        createdAt: row.created_at.toISOString(),
        updatedAt: row.updated_at.toISOString()
    };
}

async function findAll() {
    const result = await pool.query(
        'SELECT * FROM menu_items'
    );

    return result.rows.map(mapItem);
}

async function findById(id) {
    const result = await pool.query(
        'SELECT * FROM menu_items WHERE id = $1',
        [id]
    );

    return mapItem(result.rows[0]);
}

async function create(values) {
    const result = await pool.query(
        `INSERT INTO menu_items
        (name, category, price, weight_g, is_vegetarian, available)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *`,
        [
            values.name,
            values.category,
            values.price,
            values.weightG,
            values.isVegetarian,
            values.available
        ]
    );

    return mapItem(result.rows[0]);
}

async function update(id, values) {
    const result = await pool.query(
        `UPDATE menu_items
         SET name = $1,
             category = $2,
             price = $3,
             weight_g = $4,
             is_vegetarian = $5,
             available = $6,
             updated_at = NOW()
         WHERE id = $7
         RETURNING *`,
        [
            values.name,
            values.category,
            values.price,
            values.weightG,
            values.isVegetarian,
            values.available,
            id
        ]
    );

    return mapItem(result.rows[0]);
}

async function remove(id) {
    const result = await pool.query(
        'DELETE FROM menu_items WHERE id = $1',
        [id]
    );

    return result.rowCount > 0;
}
async function findFiltered({ q, category, sort, order, page, limit }) {
    const columns = {
        name: 'name',
        price: 'price',
        weightG: 'weight_g'
    };

    const column = columns[sort];
    const direction = order === 'desc' ? 'DESC' : 'ASC';

    const where = `
        WHERE ($1::text = '' OR name ILIKE '%' || $1 || '%')
        AND ($2::text = '' OR category = $2)
    `;

    const params = [q, category];

    let sql = `
        SELECT * FROM menu_items
        ${where}
        ORDER BY ${column} ${direction}, id ASC
    `;

    if (limit !== null) {
        sql += ' LIMIT $3 OFFSET $4';
        params.push(limit, (page - 1) * limit);
    }

    const result = await pool.query(sql, params);
    const data = result.rows.map(mapItem);

    if (limit === null) {
        return data;
    }

    const count = await pool.query(
        `SELECT COUNT(*) FROM menu_items ${where}`,
        [q, category]
    );

    return {
        data,
        meta: {
            page,
            limit,
            total: Number(count.rows[0].count)
        }
    };
}
async function findOrderItems(id) {
    const result = await pool.query(`
        SELECT oi.id,
               oi.order_id AS "orderId",
               oi.quantity,
               oi.unit_price::float AS "unitPrice",
               o.customer_email AS "customerEmail",
               o.status,
               oi.created_at AS "createdAt"
        FROM order_items oi
        JOIN orders o ON oi.order_id = o.id
        WHERE oi.menu_item_id = $1
    `, [id]);

    return result.rows;
}

async function getSalesReport() {
    const result = await pool.query(`
        SELECT m.id, m.name,
               COALESCE(SUM(oi.quantity), 0)::int AS "totalQuantity",
               COALESCE(SUM(oi.quantity * oi.unit_price), 0)::float
                   AS revenue
        FROM menu_items m
        LEFT JOIN order_items oi ON m.id = oi.menu_item_id
        GROUP BY m.id, m.name
        ORDER BY revenue DESC
    `);

    return result.rows;
}
async function createOrderItem(id, customerEmail, quantity) {
    const client = await pool.connect();

    try {
        await client.query('BEGIN');

        const menu = await client.query(
            'SELECT price FROM menu_items WHERE id = $1 FOR SHARE',
            [id]
        );

        if (!menu.rows.length) {
            throw Object.assign(
                new Error('Menu item not found'),
                { code: 'NotFound' }
            );
        }

        const order = await client.query(`
            INSERT INTO orders (customer_email)
            VALUES ($1)
            RETURNING id
        `, [customerEmail]);

        const result = await client.query(`
            INSERT INTO order_items
            (order_id, menu_item_id, quantity, unit_price)
            VALUES ($1, $2, $3, $4)
            RETURNING *
        `, [
            order.rows[0].id,
            id,
            quantity,
            menu.rows[0].price
        ]);

        await client.query('COMMIT');

        return result.rows[0];

    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}
module.exports = {
    findAll,
    findById,
    create,
    update,
    remove,
    findFiltered,
    findOrderItems,
    getSalesReport,
    createOrderItem,
};