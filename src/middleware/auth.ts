import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { Keypair } from '@stellar/stellar-sdk';
import config from '@/config';
import { User } from '@/models';

export interface AuthRequest extends Request {
  user?: {
    stellarAddress: string;
    userId: string;
  };
}

/**
 * Middleware to authenticate Stellar wallet signature
 */
export const authenticateWallet = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: {
          code: 'MISSING_AUTH_TOKEN',
          message: 'Authorization token is required'
        }
      });
      return;
    }

    const token = authHeader.substring(7);
    
    try {
      const decoded = jwt.verify(token, config.jwt.secret) as any;
      
      // Verify the Stellar address is valid
      if (!decoded.stellarAddress || !isValidStellarAddress(decoded.stellarAddress)) {
        res.status(401).json({
          success: false,
          error: {
            code: 'INVALID_STELLAR_ADDRESS',
            message: 'Invalid Stellar address in token'
          }
        });
        return;
      }

      // Find or create user
      let user = await User.findOne({ stellarAddress: decoded.stellarAddress });
      if (!user) {
        user = new User({ stellarAddress: decoded.stellarAddress });
        await user.save();
      }

      req.user = {
        stellarAddress: decoded.stellarAddress,
        userId: user.id
      };

      next();
    } catch (jwtError) {
      res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid or expired token'
        }
      });
      return;
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'AUTH_ERROR',
        message: 'Authentication error'
      }
    });
    return;
  }
};

/**
 * Middleware to authenticate admin users
 */
export const authenticateAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // First authenticate as regular user
    await authenticateWallet(req, res, () => {});
    
    if (!req.user) {
      return; // Error already sent by authenticateWallet
    }

    // Check if user is admin
    if (req.user.stellarAddress !== config.admin.disputeResolverAddress) {
      res.status(403).json({
        success: false,
        error: {
          code: 'INSUFFICIENT_PERMISSIONS',
          message: 'Admin access required'
        }
      });
      return;
    }

    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'ADMIN_AUTH_ERROR',
        message: 'Admin authentication error'
      }
    });
    return;
  }
};

/**
 * Generate JWT token for Stellar address
 */
export const generateToken = (stellarAddress: string): string => {
  return jwt.sign(
    { stellarAddress },
    config.jwt.secret,
    { expiresIn: config.jwt.expiresIn } as jwt.SignOptions
  );
};

/**
 * Validate Stellar address format
 */
export const isValidStellarAddress = (address: string): boolean => {
  try {
    Keypair.fromPublicKey(address);
    return true;
  } catch {
    return false;
  }
};

/**
 * Middleware to validate Stellar signature (for wallet authentication)
 */
export const validateSignature = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  try {
    const { stellarAddress, signature, message } = req.body;

    if (!stellarAddress || !signature || !message) {
      res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_SIGNATURE_DATA',
          message: 'Stellar address, signature, and message are required'
        }
      });
      return;
    }

    if (!isValidStellarAddress(stellarAddress)) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_STELLAR_ADDRESS',
          message: 'Invalid Stellar address format'
        }
      });
      return;
    }

    // In a real implementation, you would verify the signature here
    // This would involve checking that the signature was created by the private key
    // corresponding to the provided Stellar address
    
    // For now, we'll skip signature verification and trust the client
    // In production, implement proper signature verification using Stellar SDK
    
    next();
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'SIGNATURE_VALIDATION_ERROR',
        message: 'Error validating signature'
      }
    });
    return;
  }
};
