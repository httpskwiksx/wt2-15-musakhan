const express = require('express');
const controller = require('../controllers/menu-items.controller');
const loadItem = require('../middlewares/load-item');
const validate = require('../middlewares/validate');
const menuItemSchema = require('../middlewares/menu-item.schema');
const calculatorController = require('../controllers/calculator.controller');
const weatherController = require('../controllers/weather.controller');
const router = express.Router();

router.get('/menu-items', controller.list);
router.get('/menu-items/:id', loadItem, controller.show);

router.post('/menu-items',
    validate(menuItemSchema), controller.create);

router.put('/menu-items/:id',
    loadItem, validate(menuItemSchema), controller.update);

router.delete('/menu-items/:id',
    loadItem, controller.remove);

router.get('/calculate', calculatorController.calculateApi);

router.get('/menu-items/:id/order-items',
    loadItem, controller.orderItems);

router.get('/reports/sales', controller.salesReport);

router.post('/menu-items/:id/order-items',
    loadItem, controller.createOrderItem);
router.get('/external/weather', weatherController.getWeather);
module.exports = router;