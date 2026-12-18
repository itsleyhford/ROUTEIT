// Admin module. Every route here needs a logged-in admin (see routes/index.js).
import { Router } from 'express';
import * as routes from '../../controllers/admin/routes.controller.js';
import * as points from '../../controllers/admin/boardingPoints.controller.js';
import * as landmarks from '../../controllers/admin/landmarks.controller.js';
import * as users from '../../controllers/admin/users.controller.js';
import * as logs from '../../controllers/admin/activityLogs.controller.js';
import * as dashboard from '../../controllers/admin/dashboard.controller.js';
import * as reports from '../../controllers/admin/reports.controller.js';
import * as ratings from '../../controllers/admin/ratings.controller.js';
import asyncHandler from '../../utils/asyncHandler.js';

const router = Router();

/** Registers the standard list / get / create / update / delete endpoints. */
function crud(path, c) {
  router.get(path, asyncHandler(c.list));
  if (c.getOne) router.get(`${path}/:id`, asyncHandler(c.getOne));
  router.post(path, asyncHandler(c.create));
  router.put(`${path}/:id`, asyncHandler(c.update));
  router.delete(`${path}/:id`, asyncHandler(c.remove));
}

// Dashboard
router.get('/dashboard', asyncHandler(dashboard.getDashboard));

// Route Data Management
crud('/routes', routes);
crud('/boarding-points', points);
crud('/landmarks', landmarks);

// User and Activity Management
router.get('/users', asyncHandler(users.list));
router.get('/users/:id', asyncHandler(users.getOne));
router.patch('/users/:id/status', asyncHandler(users.setStatus));
router.post('/users/:id/reset', asyncHandler(users.resetAccount));
router.get('/activity-logs', asyncHandler(logs.list));
router.get('/activity-logs/export', asyncHandler(logs.exportCsv)); // before /:id
router.get('/activity-logs/:id', asyncHandler(logs.getOne));

// Route issue reports from commuters
router.get('/reports', asyncHandler(reports.list));
router.patch('/reports/:id', asyncHandler(reports.resolve));

// Route ratings from commuters
router.get('/ratings', asyncHandler(ratings.list));

export default router;
