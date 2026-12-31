import { Router } from 'express';
import { postDemoReset } from '../controllers/demo.controller.js';
import { asyncHandler } from '../utils/asyncHandler.util.js';

const router = Router();

router.post('/reset', asyncHandler(postDemoReset));

export default router;