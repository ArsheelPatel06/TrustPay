import dotenv from 'dotenv';
import { AppConfig } from '@/types';

// Load environment variables
dotenv.config();

const config: AppConfig = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  
  stellar: {
    network: (process.env.STELLAR_NETWORK as 'testnet' | 'mainnet') || 'testnet',
    horizonUrl: process.env.STELLAR_HORIZON_URL || 'https://horizon-testnet.stellar.org',
    sorobanRpcUrl: process.env.SOROBAN_RPC_URL || 'https://soroban-testnet.stellar.org',
  },
  
  database: {
    mongoUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/trustpay',
    redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  },
  
  jwt: {
    secret: process.env.JWT_SECRET || 'fallback-secret-change-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  
  ipfs: {
    host: process.env.IPFS_HOST || 'ipfs.infura.io',
    port: parseInt(process.env.IPFS_PORT || '5001', 10),
    protocol: process.env.IPFS_PROTOCOL || 'https',
    projectId: process.env.IPFS_PROJECT_ID,
    projectSecret: process.env.IPFS_PROJECT_SECRET,
  },
  
  email: {
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
  
  admin: {
    walletSecret: process.env.ADMIN_WALLET_SECRET || '',
    disputeResolverAddress: process.env.DISPUTE_RESOLVER_ADDRESS || '',
  },
  
  escrow: {
    minAmount: parseFloat(process.env.MIN_ESCROW_AMOUNT || '1'),
    maxAmount: parseFloat(process.env.MAX_ESCROW_AMOUNT || '100000'),
    defaultDisputeTimeoutHours: parseInt(process.env.DEFAULT_DISPUTE_TIMEOUT_HOURS || '72', 10),
    platformFeePercentage: parseFloat(process.env.PLATFORM_FEE_PERCENTAGE || '2.5'),
  },
};

// Validation
const requiredEnvVars = [
  'JWT_SECRET',
  'MONGODB_URI',
];

const missingEnvVars = requiredEnvVars.filter(envVar => !process.env[envVar]);

if (missingEnvVars.length > 0 && config.nodeEnv === 'production') {
  throw new Error(`Missing required environment variables: ${missingEnvVars.join(', ')}`);
}

export default config;
