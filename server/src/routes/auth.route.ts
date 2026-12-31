import { Router } from 'express';
import * as authController from '../controllers/auth.controller.js';
import { asyncHandler } from '../utils/asyncHandler.util.js';

const router = Router();

router.post('/register', asyncHandler(authController.postRegister));
router.post('/login', asyncHandler(authController.postLogin));
router.post('/refresh', asyncHandler(authController.postRefresh));
router.post('/logout', asyncHandler(authController.postLogout));
router.get('/me', asyncHandler(authController.getMe));

export default router;