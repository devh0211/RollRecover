const express = require('express');
const { postRegister, postLogin } = require('../controllers/auth.controller');
const asyncHandler = require('../utils/asyncHandler.util');

const router = express.Router();

router.post('/register', asyncHandler(postRegister));
router.post('/login', asyncHandler(postLogin));

module.exports = router;