import { Router } from 'express';
import * as profile from '../controllers/profile.controller.js';
import asyncHandler from '../utils/asyncHandler.js';

// Mounted behind requireAuth in routes/index.js (commuter and admin).
const router = Router();
router.get('/', asyncHandler(profile.getProfile));
router.put('/', asyncHandler(profile.updateProfile));
export default router;
