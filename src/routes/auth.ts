import { Router } from 'express';
import { AuthController } from '@/controllers';
import { 
  validate, 
  validateSignature, 
  authenticateWallet,
  schemas,
  rateLimiter,
  strictRateLimiter
} from '@/middleware';

const router = Router();
const authController = new AuthController();

/**
 * @route GET /api/auth/challenge
 * @desc Get authentication challenge message
 * @access Public
 */
router.get('/challenge', 
  rateLimiter,
  authController.getChallenge.bind(authController)
);

/**
 * @route POST /api/auth/wallet
 * @desc Authenticate wallet and get JWT token
 * @access Public
 */
router.post('/wallet',
  strictRateLimiter,
  validate(schemas.walletAuth),
  validateSignature,
  authController.authenticateWallet.bind(authController)
);

/**
 * @route GET /api/auth/profile
 * @desc Get user profile
 * @access Private
 */
router.get('/profile',
  rateLimiter,
  authenticateWallet,
  authController.getProfile.bind(authController)
);

/**
 * @route PUT /api/auth/profile
 * @desc Update user profile
 * @access Private
 */
router.put('/profile',
  rateLimiter,
  authenticateWallet,
  authController.updateProfile.bind(authController)
);

/**
 * @route POST /api/auth/fund-testnet
 * @desc Fund testnet account (development only)
 * @access Private
 */
router.post('/fund-testnet',
  strictRateLimiter,
  authenticateWallet,
  authController.fundTestnetAccount.bind(authController)
);

export default router;
