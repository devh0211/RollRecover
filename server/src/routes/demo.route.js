const express = require('express');
const { postDemoReset } = require('../controllers/demo.controller');
const asyncHandler = require('../utils/asyncHandler.util');

const router = express.Router();

router.post('/reset', asyncHandler(postDemoReset));

module.exports = router;