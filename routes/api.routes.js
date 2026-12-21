const express = require('express');
const controller = require('../controllers/menu-items.controller');
const loadItem = require('../middlewares/load-item');
const calculatorController = require('../controllers/calculator.controller');

const router = express.Router();

router.get('/menu-items', controller.list);
router.get('/menu-items/:id', loadItem, controller.show);
router.get('/calculate', calculatorController.calculateApi);

module.exports = router;