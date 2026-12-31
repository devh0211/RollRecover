import { Router } from 'express';
import { getBoard } from '../controllers/board.controller.js';
import { asyncHandler } from '../utils/asyncHandler.util.js';

const router = Router();

router.get('/', asyncHandler(getBoard));

export default router;