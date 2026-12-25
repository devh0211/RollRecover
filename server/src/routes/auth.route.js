const express = require('express');
const { postRegister } = require('../controllers/auth.controller');
const asyncHandler = require('../utils/asyncHandler.util');

const router = express.Router();

router.post('/register', asyncHandler(postRegister));

module.exports = router;