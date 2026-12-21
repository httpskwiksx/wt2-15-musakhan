const express = require('express');
const controller = require('../controllers/menu-items.controller');
const loadItem = require('../middlewares/load-item');
const validate = require('../middlewares/validate');
const menuItemSchema = require('../middlewares/menu-item.schema');
const router = express.Router();

router.get('/', controller.list);
router.get('/new', controller.newForm);
router.get('/:id/edit', loadItem, controller.editForm);
router.get('/:id', loadItem, controller.show);
router.post('/', controller.prepareCreateForm,
    validate(menuItemSchema), controller.create);

router.post('/:id', loadItem, controller.prepareEditForm,
    validate(menuItemSchema), controller.update);
router.post('/:id/delete', loadItem, controller.remove);

module.exports = router;