const express = require('express');
const controller = require('../controllers/menu-items.controller');
const loadItem = require('../middlewares/load-item');

const router = express.Router();

router.get('/menu-items', controller.list);
router.get('/menu-items/:id', loadItem, controller.show);

module.exports = router;