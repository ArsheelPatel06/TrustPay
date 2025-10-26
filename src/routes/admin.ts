import { Router } from 'express';
import { AdminController } from '@/controllers';
import { 
  validate, 
  validateQuery,
  validateObjectIdParam,
  validateStellarAddressParam,
  authenticateAdmin,
  schemas,
  rateLimiter,
  strictRateLimiter
} from '@/middleware';

const router = Router();
const adminController = new AdminController();

/**
 * @route GET /api/admin/disputes
 * @desc Get all active disputes
 * @access Admin
 */
router.get('/disputes',
  rateLimiter,
  authenticateAdmin,
  adminController.getActiveDisputes.bind(adminController)
);

/**
 * @route GET /api/admin/disputes/:disputeId
 * @desc Get dispute by ID
 * @access Admin
 */
router.get('/disputes/:disputeId',
  rateLimiter,
  authenticateAdmin,
  validateObjectIdParam('disputeId'),
  adminController.getDispute.bind(adminController)
);

/**
 * @route POST /api/admin/disputes/resolve
 * @desc Resolve dispute
 * @access Admin
 */
router.post('/disputes/resolve',
  strictRateLimiter,
  authenticateAdmin,
  validate(schemas.resolveDispute),
  adminController.resolveDispute.bind(adminController)
);

/**
 * @route PUT /api/admin/disputes/:disputeId/status
 * @desc Update dispute status
 * @access Admin
 */
router.put('/disputes/:disputeId/status',
  rateLimiter,
  authenticateAdmin,
  validateObjectIdParam('disputeId'),
  adminController.updateDisputeStatus.bind(adminController)
);

/**
 * @route GET /api/admin/stats
 * @desc Get platform statistics
 * @access Admin
 */
router.get('/stats',
  rateLimiter,
  authenticateAdmin,
  adminController.getPlatformStats.bind(adminController)
);

/**
 * @route GET /api/admin/users
 * @desc Get all users with pagination
 * @access Admin
 */
router.get('/users',
  rateLimiter,
  authenticateAdmin,
  adminController.getUsers.bind(adminController)
);

/**
 * @route GET /api/admin/users/:address
 * @desc Get user details by address
 * @access Admin
 */
router.get('/users/:address',
  rateLimiter,
  authenticateAdmin,
  validateStellarAddressParam('address'),
  adminController.getUserDetails.bind(adminController)
);

/**
 * @route POST /api/admin/expired-escrows
 * @desc Handle expired escrows (manual trigger)
 * @access Admin
 */
router.post('/expired-escrows',
  strictRateLimiter,
  authenticateAdmin,
  adminController.handleExpiredEscrows.bind(adminController)
);

export default router;
