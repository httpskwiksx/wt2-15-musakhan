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
async function getAll(query = {}, paginate = false) {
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

    let page = 1;
    let limit = null;

    if (paginate) {
        page = Number(query.page ?? 1);
        limit = Number(query.limit ?? 10);

        if (!Number.isSafeInteger(page) || page < 1 ||
            !Number.isInteger(limit) || limit < 1 || limit > 50 ||
            !Number.isSafeInteger((page - 1) * limit)) {
            throw createError('Invalid pagination', 'ValidationError');
        }
    }

    return repository.findFiltered({
        q: q.trim(),
        category,
        sort,
        order,
        page,
        limit
    });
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

async function getOrderItems(id) {
    return repository.findOrderItems(id);
}

async function getSalesReport() {
    return repository.getSalesReport();
}
async function createOrderItem(id, values = {}) {
    const { customerEmail, quantity } = values;

    if (typeof customerEmail !== 'string' ||
        customerEmail.length > 255 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
        throw createError('Invalid email', 'ValidationError');
    }

    if (!Number.isInteger(quantity) || quantity < 1 ||
        quantity > 2147483647) {
        throw createError('Invalid quantity', 'ValidationError');
    }

    return repository.createOrderItem(
        id, customerEmail, quantity
    );
}
module.exports = {
    categories,
    sortFields,
    getAll,
    getById,
    create,
    update,
    remove,
    getOrderItems,
    getSalesReport,
    createOrderItem,
};