import { Router } from 'express';
import { asyncHandler } from '../utils/asyncHandler.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { overview } from '../controllers/analytics.controller.js';

const router = Router();

router.get('/overview', authenticate, authorize('organizer', 'admin'), asyncHandler(overview));

export default router;
