const express = require('express');
const { getBoard } = require('../controllers/board.controller');
const asyncHandler = require('../utils/asyncHandler.util');

const router = express.Router();

router.get('/', asyncHandler(getBoard));

module.exports = router;