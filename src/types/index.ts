// Core Types for TrustPay Escrow System

export interface User {
  id: string;
  stellarAddress: string;
  email?: string;
  username?: string;
  reputation: number;
  totalEscrows: number;
  successfulEscrows: number;
  createdAt: Date;
  updatedAt: Date;
}

export enum EscrowStatus {
  CREATED = 'created',
  FUNDED = 'funded',
  WORK_SUBMITTED = 'work_submitted',
  APPROVED = 'approved',
  DISPUTED = 'disputed',
  RESOLVED = 'resolved',
  CANCELLED = 'cancelled',
  EXPIRED = 'expired'
}

export enum DisputeStatus {
  NONE = 'none',
  INITIATED = 'initiated',
  UNDER_REVIEW = 'under_review',
  RESOLVED = 'resolved'
}

export enum DisputeResolution {
  FAVOR_CLIENT = 'favor_client',
  FAVOR_FREELANCER = 'favor_freelancer',
  PARTIAL_REFUND = 'partial_refund'
}

export interface Escrow {
  id: string;
  clientAddress: string;
  freelancerAddress: string;
  amount: string;
  currency: string; // e.g., 'USDC', 'XLM'
  title: string;
  description: string;
  status: EscrowStatus;
  stellarTxHash?: string;
  escrowAccountId?: string;
  deadline: Date;
  workSubmission?: WorkSubmission;
  dispute?: Dispute;
  platformFee: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkSubmission {
  id: string;
  escrowId: string;
  freelancerAddress: string;
  ipfsHash: string;
  fileName: string;
  fileSize: number;
  description: string;
  submittedAt: Date;
}

export interface Dispute {
  id: string;
  escrowId: string;
  initiatorAddress: string;
  reason: string;
  evidence?: string[];
  status: DisputeStatus;
  resolution?: DisputeResolution;
  resolverAddress?: string;
  resolvedAt?: Date;
  createdAt: Date;
}

export interface StellarTransaction {
  id: string;
  escrowId: string;
  txHash: string;
  type: 'create_escrow' | 'fund_escrow' | 'release_funds' | 'refund' | 'dispute_resolution';
  amount?: string;
  fromAddress: string;
  toAddress: string;
  status: 'pending' | 'success' | 'failed';
  createdAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  escrowId: string;
  type: 'escrow_created' | 'work_submitted' | 'payment_released' | 'dispute_initiated' | 'dispute_resolved';
  title: string;
  message: string;
  read: boolean;
  createdAt: Date;
}

// API Request/Response Types
export interface CreateEscrowRequest {
  freelancerAddress: string;
  amount: string;
  currency: string;
  title: string;
  description: string;
  deadline: string; // ISO date string
}

export interface CreateEscrowResponse {
  escrow: Escrow;
  escrowAccountId: string;
  fundingInstructions: {
    accountId: string;
    amount: string;
    currency: string;
    memo?: string;
  };
}

export interface SubmitWorkRequest {
  escrowId: string;
  description: string;
  file: Express.Multer.File;
}

export interface SubmitWorkResponse {
  workSubmission: WorkSubmission;
  ipfsHash: string;
}

export interface ApproveWorkRequest {
  escrowId: string;
  rating?: number; // 1-5 stars
  feedback?: string;
}

export interface InitiateDisputeRequest {
  escrowId: string;
  reason: string;
  evidence?: string[];
}

export interface ResolveDisputeRequest {
  disputeId: string;
  resolution: DisputeResolution;
  notes?: string;
}

// Stellar-specific types
export interface StellarAccount {
  accountId: string;
  sequence: string;
  balances: Array<{
    asset_type: string;
    asset_code?: string;
    asset_issuer?: string;
    balance: string;
  }>;
}

export interface EscrowContractData {
  client: string;
  freelancer: string;
  amount: string;
  currency: string;
  deadline: number;
  status: number;
  workHash?: string;
}

// Configuration types
export interface AppConfig {
  port: number;
  nodeEnv: string;
  stellar: {
    network: 'testnet' | 'mainnet';
    horizonUrl: string;
    sorobanRpcUrl: string;
  };
  database: {
    mongoUri: string;
    redisUrl: string;
  };
  jwt: {
    secret: string;
    expiresIn: string;
  };
  ipfs: {
    host: string;
    port: number;
    protocol: string;
    projectId?: string;
    projectSecret?: string;
  };
  email: {
    host: string;
    port: number;
    user: string;
    pass: string;
  };
  admin: {
    walletSecret: string;
    disputeResolverAddress: string;
  };
  escrow: {
    minAmount: number;
    maxAmount: number;
    defaultDisputeTimeoutHours: number;
    platformFeePercentage: number;
  };
}

// Error types
export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: ApiError;
  timestamp: string;
}
