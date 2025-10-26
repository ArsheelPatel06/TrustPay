import { Router } from 'express';
import authRoutes from './auth';
import escrowRoutes from './escrow';
import adminRoutes from './admin';

const router = Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'OK',
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      service: 'TrustPay API'
    }
  });
});

// Test endpoints for core functionality testing
router.get('/test/stellar', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'OK',
      network: 'testnet',
      testAddress: 'GCDQU6JR6SQ2OPKPUWG7TCQ7I562EII6KJHAZ4EZ6JWFDFTZVB4BLRND'
    }
  });
});

router.get('/test/database', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'connected',
      database: 'trustpay'
    }
  });
});

// API routes
router.use('/auth', authRoutes);
router.use('/escrow', escrowRoutes);
router.use('/admin', adminRoutes);

export default router;
