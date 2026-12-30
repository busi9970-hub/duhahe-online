/**
 * API router — the single mount point for all versioned routes.
 *
 * Every module registers itself here:
 *   router.use('/products', productRoutes)
 *
 * Adding a module must NOT change existing paths; breaking changes require a
 * new version prefix (/api/v2).
 */
import { Router } from 'express';
import healthRoutes from './health.routes.js';

const router = Router();

// Liveness/readiness live at the API root (no /v1) so probes never version.
router.use('/health', healthRoutes);

// --- v1 modules (Phase Six) -------------------------------------------------
// router.use('/auth', authRoutes);
// router.use('/products', productRoutes);
// router.use('/categories', categoryRoutes);
// router.use('/sellers', sellerRoutes);
// router.use('/cart', cartRoutes);
// router.use('/orders', orderRoutes);
// router.use('/payments', paymentRoutes);
// router.use('/admin', adminRoutes);

export default router;
