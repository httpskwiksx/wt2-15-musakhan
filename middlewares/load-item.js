const service = require('../services/menu-items.service');

async function loadItem(req, res, next) {
    req.item = await service.getById(req.params.id);

    next();
}

module.exports = loadItem;