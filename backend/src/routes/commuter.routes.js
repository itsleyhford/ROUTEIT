// Commuter features. Mounted behind requireAuth (login required before searching).
import { Router } from 'express';
import * as search from '../controllers/search.controller.js';
import * as saved from '../controllers/savedRoutes.controller.js';
import * as reports from '../controllers/reports.controller.js';
import asyncHandler from '../utils/asyncHandler.js';

const router = Router();

// Route Search + Navigation Guidance
router.get('/places/suggest', asyncHandler(search.suggest));
router.get('/search/routes', asyncHandler(search.searchRoutes));
router.get('/jeepney-routes', asyncHandler(search.listJeepneyCodes));
router.get('/jeepney-routes/:code', asyncHandler(search.getJeepneyCode));

// Saved Routes
router.get('/saved-routes', asyncHandler(saved.list));
router.get('/saved-routes/:id', asyncHandler(saved.getOne));
router.post('/saved-routes', asyncHandler(saved.create));
router.delete('/saved-routes/:id', asyncHandler(saved.remove));

// Route issue reports + notifications
router.post('/reports', asyncHandler(reports.create));
router.get('/reports/mine', asyncHandler(reports.listMine));
router.get('/notifications', asyncHandler(reports.listNotifications));
router.post('/notifications/read', asyncHandler(reports.markNotificationsRead));

export default router;
