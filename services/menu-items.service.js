const repository = require('../models/menu-items.repository');

const categories = [
    'starter',
    'main',
    'salad',
    'dessert',
    'drink'
];

const sortFields = ['name', 'price', 'weightG'];
function createError(message, code) {
    const error = new Error(message);
    error.code = code;

    return error;
}
async function getAll(query = {}) {
    const {
        q = '',
        category = '',
        sort = 'name',
        order = 'asc'
    } = query;

    if (typeof q !== 'string') {
        throw createError('Invalid search value', 'ValidationError');
    }

    if (category !== '' && !categories.includes(category)) {
        throw createError('Invalid category', 'ValidationError');
    }

    if (!sortFields.includes(sort)) {
        throw createError('Invalid sort field', 'ValidationError');
    }

    if (!['asc', 'desc'].includes(order)) {
        throw createError('Invalid sort order', 'ValidationError');
    }

    let items = await repository.findAll();

    if (q.trim()) {
        items = items.filter(item =>
            item.name.toLowerCase().includes(
                q.trim().toLowerCase()
            )
        );
    }

    if (category) {
        items = items.filter(item =>
            item.category === category
        );
    }

    items.sort((a, b) => {
        const comparison = sort === 'name'
            ? a.name.localeCompare(b.name)
            : a[sort] - b[sort];

        return order === 'asc'
            ? comparison
            : -comparison;
    });

    return items;
}
async function getById(id) {
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

    if (!uuidPattern.test(id)) {
        throw createError('Invalid UUID', 'ValidationError');
    }

    const item = await repository.findById(id);

    if (!item) {
        throw createError('Menu item not found', 'NotFound');
    }

    return item;
}

async function checkUniqueName(name, excludeId = null) {
    const items = await repository.findAll();

    const duplicate = items.find(item =>
        item.id !== excludeId &&
        item.name.trim().toLowerCase() ===
        name.trim().toLowerCase()
    );

    if (duplicate) {
        throw createError(
            'A menu item with this name already exists',
            'Conflict'
        );
    }
}

async function create(values) {
    await checkUniqueName(values.name);

    return repository.create(values);
}

async function update(id, values) {
    await getById(id);
    await checkUniqueName(values.name, id);

    return repository.update(id, values);
}

async function remove(id) {
    await getById(id);

    return repository.remove(id);
}

module.exports = {
    categories,
    sortFields,
    getAll,
    getById,
    create,
    update,
    remove
};