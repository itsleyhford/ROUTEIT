// Central router: everything is under /api.
//   /api/auth/*      public (register, login) + logged-in (logout, me)
//   /api/profile     any logged-in user
//   /api/...         commuter features (logged-in)
//   /api/admin/*     admin only
import { Router } from 'express';
import { requireAuth, requireRole, requirePasswordChanged } from '../middleware/auth.js';
import authRoutes from './auth.routes.js';
import profileRoutes from './profile.routes.js';
import commuterRoutes from './commuter.routes.js';
import adminRoutes from './admin/index.js';

const router = Router();

router.get('/health', (_req, res) => res.json({ status: 'ok', app: 'ROUTE IT API' }));
router.use('/auth', authRoutes);
router.use('/profile', requireAuth, profileRoutes);
router.use('/admin', requireAuth, requirePasswordChanged, requireRole('admin'), adminRoutes);
router.use('/', requireAuth, requirePasswordChanged, requireRole('commuter', 'admin'), commuterRoutes);

export default router;
