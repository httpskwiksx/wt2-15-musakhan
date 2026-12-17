const service = require('../services/menu-items.service');

async function list(req, res) {
    const items = await service.getAll(req.query);

    return res.json(items);
}

function show(req, res) {
    return res.json(req.item);
}

module.exports = {
    list,
    show
};