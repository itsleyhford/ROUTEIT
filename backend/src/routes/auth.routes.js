import { Router } from 'express';
import * as auth from '../controllers/auth.controller.js';
import { requireAuth } from '../middleware/auth.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = Router();
router.post('/register', asyncHandler(auth.register));
router.post('/login', asyncHandler(auth.login));
router.get('/check', asyncHandler(auth.checkAvailability));
router.post('/logout', requireAuth, asyncHandler(auth.logout));
router.get('/me', requireAuth, asyncHandler(auth.me));
export default router;
