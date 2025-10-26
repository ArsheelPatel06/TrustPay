import { Response } from 'express';
import { AuthRequest } from '@/middleware/auth';
import EscrowService from '@/services/EscrowService';
import { 
  CreateEscrowRequest,
  SubmitWorkRequest,
  ApproveWorkRequest,
  InitiateDisputeRequest,
  EscrowStatus 
} from '@/types';

export class EscrowController {
  private escrowService: EscrowService;

  constructor() {
    this.escrowService = new EscrowService();
  }

  /**
   * Create a new escrow
   */
  async createEscrow(req: AuthRequest, res: Response): Promise<void> {
    try {
      const clientAddress = req.user!.stellarAddress;
      const escrowData: CreateEscrowRequest = req.body;

      const result = await this.escrowService.createEscrow(clientAddress, escrowData);

      res.status(201).json({
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'CREATE_ESCROW_ERROR',
          message: `Failed to create escrow: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Get escrow by ID
   */
  async getEscrow(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { escrowId } = req.params;
      const userAddress = req.user!.stellarAddress;

      const escrow = await this.escrowService.getEscrow(escrowId);
      
      if (!escrow) {
        res.status(404).json({
          success: false,
          error: {
            code: 'ESCROW_NOT_FOUND',
            message: 'Escrow not found'
          },
          timestamp: new Date().toISOString()
        });
        return;
      }

      // Check if user is authorized to view this escrow
      if (escrow.clientAddress !== userAddress && escrow.freelancerAddress !== userAddress) {
        res.status(403).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED_ACCESS',
            message: 'You are not authorized to view this escrow'
          },
          timestamp: new Date().toISOString()
        });
        return;
      }

      res.json({
        success: true,
        data: escrow.toJSON(),
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'GET_ESCROW_ERROR',
          message: `Failed to get escrow: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Get user's escrows
   */
  async getUserEscrows(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userAddress = req.user!.stellarAddress;
      const { status, limit, offset } = req.query as any;

      const escrows = await this.escrowService.getUserEscrows(
        userAddress,
        status as EscrowStatus,
        parseInt(limit) || 20,
        parseInt(offset) || 0
      );

      res.json({
        success: true,
        data: {
          escrows: escrows.map(e => e.toJSON()),
          pagination: {
            limit: parseInt(limit) || 20,
            offset: parseInt(offset) || 0,
            total: escrows.length
          }
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'GET_USER_ESCROWS_ERROR',
          message: `Failed to get user escrows: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Submit work for escrow
   */
  async submitWork(req: AuthRequest, res: Response): Promise<void> {
    try {
      const freelancerAddress = req.user!.stellarAddress;
      const { escrowId, description } = req.body;
      const file = req.file;

      if (!file) {
        res.status(400).json({
          success: false,
          error: {
            code: 'FILE_REQUIRED',
            message: 'Work file is required'
          },
          timestamp: new Date().toISOString()
        });
        return;
      }

      const workRequest: SubmitWorkRequest = {
        escrowId,
        description,
        file
      };

      const result = await this.escrowService.submitWork(freelancerAddress, workRequest);

      res.json({
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'SUBMIT_WORK_ERROR',
          message: `Failed to submit work: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Approve work and release payment
   */
  async approveWork(req: AuthRequest, res: Response): Promise<void> {
    try {
      const clientAddress = req.user!.stellarAddress;
      const approvalRequest: ApproveWorkRequest = req.body;

      const result = await this.escrowService.approveWork(clientAddress, approvalRequest);

      res.json({
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'APPROVE_WORK_ERROR',
          message: `Failed to approve work: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Initiate dispute
   */
  async initiateDispute(req: AuthRequest, res: Response): Promise<void> {
    try {
      const initiatorAddress = req.user!.stellarAddress;
      const disputeRequest: InitiateDisputeRequest = req.body;

      const dispute = await this.escrowService.initiateDispute(initiatorAddress, disputeRequest);

      res.json({
        success: true,
        data: dispute.toJSON(),
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'INITIATE_DISPUTE_ERROR',
          message: `Failed to initiate dispute: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Fund escrow (webhook endpoint)
   */
  async fundEscrow(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { escrowId, txHash } = req.body;

      const escrow = await this.escrowService.fundEscrow(escrowId, txHash);

      res.json({
        success: true,
        data: escrow.toJSON(),
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'FUND_ESCROW_ERROR',
          message: `Failed to fund escrow: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Get escrow statistics
   */
  async getEscrowStats(req: AuthRequest, res: Response): Promise<void> {
    try {
      const stats = await this.escrowService.getEscrowStats();

      res.json({
        success: true,
        data: stats,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'GET_STATS_ERROR',
          message: `Failed to get escrow statistics: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Cancel escrow (client only, before funding)
   */
  async cancelEscrow(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { escrowId } = req.params;
      const clientAddress = req.user!.stellarAddress;

      const escrow = await this.escrowService.getEscrow(escrowId);
      
      if (!escrow) {
        res.status(404).json({
          success: false,
          error: {
            code: 'ESCROW_NOT_FOUND',
            message: 'Escrow not found'
          },
          timestamp: new Date().toISOString()
        });
        return;
      }

      if (escrow.clientAddress !== clientAddress) {
        res.status(403).json({
          success: false,
          error: {
            code: 'UNAUTHORIZED_ACCESS',
            message: 'Only the client can cancel the escrow'
          },
          timestamp: new Date().toISOString()
        });
        return;
      }

      if (!escrow.canBeCancelled()) {
        res.status(400).json({
          success: false,
          error: {
            code: 'CANNOT_CANCEL',
            message: 'Escrow cannot be cancelled in its current state'
          },
          timestamp: new Date().toISOString()
        });
        return;
      }

      await escrow.updateStatus(EscrowStatus.CANCELLED);

      res.json({
        success: true,
        data: {
          message: 'Escrow cancelled successfully',
          escrow: escrow.toJSON()
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'CANCEL_ESCROW_ERROR',
          message: `Failed to cancel escrow: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }
}

export default EscrowController;
