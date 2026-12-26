const express = require('express');
const {
  postRegister,
  postLogin,
  postRefresh,
  postLogout,
  getMe,
} = require('../controllers/auth.controller');
const asyncHandler = require('../utils/asyncHandler.util');

const router = express.Router();

router.post('/register', asyncHandler(postRegister));
router.post('/login', asyncHandler(postLogin));
router.post('/refresh', asyncHandler(postRefresh));
router.post('/logout', asyncHandler(postLogout));
router.get('/me', asyncHandler(getMe));

module.exports = router;
