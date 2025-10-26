import { Request, Response } from 'express';
import { generateToken } from '@/middleware/auth';
import { User } from '@/models';
import StellarService from '@/services/StellarService';

export class AuthController {
  private stellarService: StellarService;

  constructor() {
    this.stellarService = new StellarService();
  }

  /**
   * Authenticate wallet and generate JWT token
   */
  async authenticateWallet(req: Request, res: Response): Promise<void> {
    try {
      const { stellarAddress, signature, message } = req.body;

      // In a real implementation, verify the signature here
      // For now, we'll trust the client has signed the message properly
      
      // Find or create user
      let user = await User.findOne({ stellarAddress });
      if (!user) {
        user = new User({ stellarAddress });
        await user.save();
      }

      // Generate JWT token
      const token = generateToken(stellarAddress);

      res.json({
        success: true,
        data: {
          token,
          user: user.toJSON(),
          expiresIn: '7d'
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'AUTH_ERROR',
          message: `Authentication failed: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Get authentication challenge message
   */
  async getChallenge(req: Request, res: Response): Promise<void> {
    try {
      const { stellarAddress } = req.query;

      if (!stellarAddress || typeof stellarAddress !== 'string') {
        res.status(400).json({
          success: false,
          error: {
            code: 'MISSING_ADDRESS',
            message: 'Stellar address is required'
          },
          timestamp: new Date().toISOString()
        });
        return;
      }

      // Generate challenge message
      const timestamp = Date.now();
      const message = `TrustPay Authentication\nAddress: ${stellarAddress}\nTimestamp: ${timestamp}\nPlease sign this message to authenticate.`;

      res.json({
        success: true,
        data: {
          message,
          timestamp
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'CHALLENGE_ERROR',
          message: `Failed to generate challenge: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Get user profile
   */
  async getProfile(req: Request, res: Response): Promise<void> {
    try {
      const stellarAddress = (req as any).user?.stellarAddress;
      
      const user = await User.findOne({ stellarAddress });
      if (!user) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          },
          timestamp: new Date().toISOString()
        });
        return;
      }

      res.json({
        success: true,
        data: user.toJSON(),
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'PROFILE_ERROR',
          message: `Failed to get profile: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Update user profile
   */
  async updateProfile(req: Request, res: Response): Promise<void> {
    try {
      const stellarAddress = (req as any).user?.stellarAddress;
      const { email, username } = req.body;

      const user = await User.findOne({ stellarAddress });
      if (!user) {
        res.status(404).json({
          success: false,
          error: {
            code: 'USER_NOT_FOUND',
            message: 'User not found'
          },
          timestamp: new Date().toISOString()
        });
        return;
      }

      // Update fields if provided
      if (email !== undefined) user.email = email;
      if (username !== undefined) user.username = username;

      await user.save();

      res.json({
        success: true,
        data: user.toJSON(),
        timestamp: new Date().toISOString()
      });
    } catch (error: any) {
      if (error.code === 11000) {
        res.status(409).json({
          success: false,
          error: {
            code: 'DUPLICATE_ENTRY',
            message: 'Email or username already exists'
          },
          timestamp: new Date().toISOString()
        });
        return;
      }

      res.status(500).json({
        success: false,
        error: {
          code: 'UPDATE_PROFILE_ERROR',
          message: `Failed to update profile: ${error.message || error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Fund testnet account (development only)
   */
  async fundTestnetAccount(req: Request, res: Response): Promise<void> {
    try {
      const stellarAddress = (req as any).user?.stellarAddress;
      
      const success = await this.stellarService.fundTestnetAccount(stellarAddress);
      
      if (success) {
        res.json({
          success: true,
          data: {
            message: 'Account funded successfully',
            address: stellarAddress
          },
          timestamp: new Date().toISOString()
        });
      } else {
        res.status(400).json({
          success: false,
          error: {
            code: 'FUNDING_FAILED',
            message: 'Failed to fund testnet account'
          },
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'FUNDING_ERROR',
          message: `Testnet funding error: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }
}

export default AuthController;
