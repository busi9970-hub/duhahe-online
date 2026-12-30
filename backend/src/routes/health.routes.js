/**
 * Health endpoints. Unauthenticated by design: uptime probes and load balancers
 * cannot present credentials.
 */
import { Router } from 'express';
import { liveness, readiness } from '../controllers/health.controller.js';
import { asyncHandler } from '../utils/asyncHandler.js';

const router = Router();

router.get('/', liveness);
router.get('/ready', asyncHandler(readiness));

export default router;
