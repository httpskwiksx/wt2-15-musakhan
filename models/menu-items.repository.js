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

module.exports = {
    findAll,
    findById,
    create,
    update,
    remove
};