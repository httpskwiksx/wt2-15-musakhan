const express = require('express');
const controller = require('../controllers/calculator.controller');

const router = express.Router();

router.get('/', controller.show);
router.post('/', controller.calculate);

module.exports = router;
