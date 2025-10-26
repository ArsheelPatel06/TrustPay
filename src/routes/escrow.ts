import { Router } from 'express';
import { EscrowController } from '@/controllers';
import { 
  validate, 
  validateQuery,
  validateObjectIdParam,
  authenticateWallet,
  validateFileUpload,
  schemas,
  rateLimiter,
  strictRateLimiter,
  upload
} from '@/middleware';

const router = Router();
const escrowController = new EscrowController();

/**
 * @route POST /api/escrow
 * @desc Create a new escrow
 * @access Private
 */
router.post('/',
  strictRateLimiter,
  authenticateWallet,
  validate(schemas.createEscrow),
  escrowController.createEscrow.bind(escrowController)
);

/**
 * @route GET /api/escrow/my
 * @desc Get user's escrows
 * @access Private
 */
router.get('/my',
  rateLimiter,
  authenticateWallet,
  validateQuery(schemas.getUserEscrows),
  escrowController.getUserEscrows.bind(escrowController)
);

/**
 * @route GET /api/escrow/stats
 * @desc Get escrow statistics
 * @access Private
 */
router.get('/stats',
  rateLimiter,
  authenticateWallet,
  escrowController.getEscrowStats.bind(escrowController)
);

/**
 * @route GET /api/escrow/:escrowId
 * @desc Get escrow by ID
 * @access Private
 */
router.get('/:escrowId',
  rateLimiter,
  authenticateWallet,
  validateObjectIdParam('escrowId'),
  escrowController.getEscrow.bind(escrowController)
);

/**
 * @route POST /api/escrow/:escrowId/submit-work
 * @desc Submit work for escrow
 * @access Private
 */
router.post('/:escrowId/submit-work',
  strictRateLimiter,
  authenticateWallet,
  validateObjectIdParam('escrowId'),
  upload.single('workFile'),
  validateFileUpload,
  validate(schemas.submitWork),
  escrowController.submitWork.bind(escrowController)
);

/**
 * @route POST /api/escrow/:escrowId/approve
 * @desc Approve work and release payment
 * @access Private
 */
router.post('/:escrowId/approve',
  strictRateLimiter,
  authenticateWallet,
  validateObjectIdParam('escrowId'),
  validate(schemas.approveWork),
  escrowController.approveWork.bind(escrowController)
);

/**
 * @route POST /api/escrow/:escrowId/dispute
 * @desc Initiate dispute
 * @access Private
 */
router.post('/:escrowId/dispute',
  strictRateLimiter,
  authenticateWallet,
  validateObjectIdParam('escrowId'),
  validate(schemas.initiateDispute),
  escrowController.initiateDispute.bind(escrowController)
);

/**
 * @route DELETE /api/escrow/:escrowId
 * @desc Cancel escrow
 * @access Private
 */
router.delete('/:escrowId',
  strictRateLimiter,
  authenticateWallet,
  validateObjectIdParam('escrowId'),
  escrowController.cancelEscrow.bind(escrowController)
);

/**
 * @route POST /api/escrow/fund
 * @desc Fund escrow (webhook endpoint)
 * @access Private
 */
router.post('/fund',
  rateLimiter,
  authenticateWallet,
  escrowController.fundEscrow.bind(escrowController)
);

export default router;
