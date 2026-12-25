const express = require('express');
const { postDemoReset } = require('../controllers/demo.controller');

const router = express.Router();

router.post('/reset', postDemoReset);

module.exports = router;