const service = require('../services/menu-items.service');
const weatherService = require('../services/weather.service');

async function list(req, res) {
    const isApi = req.originalUrl.startsWith('/api/');
    const items = await service.getAll(req.query, isApi);

    if (isApi) {
        return res.json(items);
    }

    return res.render('menu-items/list', {
        items,
        categories: service.categories,
        query: req.query
    });
}

async function show(req, res) {
    if (req.originalUrl.startsWith('/api/')) {
        const orderItems = await service.getOrderItems(req.item.id);

        const data = {
            ...req.item,
            orderItems
        };

        if (req.query.include === 'external') {
            data.external = await weatherService.getWeather(
                req.query.city ?? 'Astana'
            );
        }

        return res.json(data);
    }

    return res.render('menu-items/show', {
        item: req.item,
        query: req.query
    });
}
function newForm(req, res) {
    return res.render('menu-items/form', {
        title: 'Add new dish',
        action: '/menu-items',
        item: {},
        errors: {},
        categories: service.categories
    });
}

function editForm(req, res) {
    return res.render('menu-items/form', {
        title: 'Edit dish',
        action: '/menu-items/' + req.item.id,
        item: req.item,
        errors: {},
        categories: service.categories
    });
}
async function create(req, res) {
    const item = await service.create(req.validated);

    if (req.originalUrl.startsWith('/api/')) {
        return res.status(201)
            .location('/api/menu-items/' + item.id)
            .json(item);
    }

    return res.redirect(
        303, '/menu-items/' + item.id + '?msg=created'
    );
}

async function update(req, res) {
    const item = await service.update(
        req.item.id,
        req.validated
    );

    if (req.originalUrl.startsWith('/api/')) {
        return res.status(200).json(item);
    }

    return res.redirect(
        303, '/menu-items/' + item.id + '?msg=updated'
    );
}

async function remove(req, res) {
    await service.remove(req.item.id);

    if (req.originalUrl.startsWith('/api/')) {
        return res.status(204).end();
    }

    return res.redirect(303, '/menu-items?msg=deleted');
}
function prepareCreateForm(req, res, next) {
    res.locals.form = {
        title: 'Add new dish',
        action: '/menu-items',
        item: req.body || {},
        categories: service.categories
    };

    next();
}

function prepareEditForm(req, res, next) {
    res.locals.form = {
        title: 'Edit dish',
        action: '/menu-items/' + req.item.id,
        item: req.body || {},
        categories: service.categories
    };

    next();
}
async function orderItems(req, res) {
    const items = await service.getOrderItems(req.item.id);
    return res.json(items);
}

async function salesReport(req, res) {
    const report = await service.getSalesReport();
    return res.json(report);
}
async function createOrderItem(req, res) {
    const item = await service.createOrderItem(
        req.item.id,
        req.body
    );

    return res.status(201).json(item);
}
module.exports = {
    list,
    show,
    newForm,
    editForm,
    create,
    update,
    remove,
    prepareCreateForm,
    prepareEditForm,
    orderItems,
    salesReport,
    createOrderItem,
};