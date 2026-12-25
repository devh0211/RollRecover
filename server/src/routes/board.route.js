const express = require('express');
const { getBoard } = require('../controllers/board.controller');

const router = express.Router();

router.get('/', getBoard);

module.exports = router;