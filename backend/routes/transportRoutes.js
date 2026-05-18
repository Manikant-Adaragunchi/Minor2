const express = require('express');
const router = express.Router();
const { getTransportOptions } = require('../controllers/transportController');

router.get('/', getTransportOptions);

module.exports = router;
