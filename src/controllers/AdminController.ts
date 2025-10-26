import { Response } from 'express';
import { AuthRequest } from '@/middleware/auth';
import EscrowService from '@/services/EscrowService';
import { Dispute, Escrow, User } from '@/models';
import { ResolveDisputeRequest, DisputeStatus } from '@/types';

export class AdminController {
  private escrowService: EscrowService;

  constructor() {
    this.escrowService = new EscrowService();
  }

  /**
   * Get all active disputes
   */
  async getActiveDisputes(req: AuthRequest, res: Response): Promise<void> {
    try {
      const disputes = await Dispute.find({
        status: { $in: [DisputeStatus.INITIATED, DisputeStatus.UNDER_REVIEW] }
      })
        .populate({
          path: 'escrowId',
          model: 'Escrow',
          populate: [
            { path: 'workSubmission', model: 'WorkSubmission' }
          ]
        })
        .sort({ createdAt: -1 });

      res.json({
        success: true,
        data: {
          disputes: disputes.map(d => d.toJSON()),
          total: disputes.length
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'GET_DISPUTES_ERROR',
          message: `Failed to get active disputes: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Get dispute by ID
   */
  async getDispute(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { disputeId } = req.params;

      const dispute = await Dispute.findById(disputeId)
        .populate({
          path: 'escrowId',
          model: 'Escrow',
          populate: [
            { path: 'workSubmission', model: 'WorkSubmission' }
          ]
        });

      if (!dispute) {
        res.status(404).json({
          success: false,
          error: {
            code: 'DISPUTE_NOT_FOUND',
            message: 'Dispute not found'
          },
          timestamp: new Date().toISOString()
        });
        return;
      }

      res.json({
        success: true,
        data: dispute.toJSON(),
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'GET_DISPUTE_ERROR',
          message: `Failed to get dispute: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Resolve dispute
   */
  async resolveDispute(req: AuthRequest, res: Response): Promise<void> {
    try {
      const resolverAddress = req.user!.stellarAddress;
      const resolveRequest: ResolveDisputeRequest = req.body;

      const result = await this.escrowService.resolveDispute(resolverAddress, resolveRequest);

      res.json({
        success: true,
        data: result,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(400).json({
        success: false,
        error: {
          code: 'RESOLVE_DISPUTE_ERROR',
          message: `Failed to resolve dispute: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Update dispute status
   */
  async updateDisputeStatus(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { disputeId } = req.params;
      const { status } = req.body;

      const dispute = await Dispute.findById(disputeId);
      if (!dispute) {
        res.status(404).json({
          success: false,
          error: {
            code: 'DISPUTE_NOT_FOUND',
            message: 'Dispute not found'
          },
          timestamp: new Date().toISOString()
        });
        return;
      }

      await dispute.updateStatus(status);

      res.json({
        success: true,
        data: dispute.toJSON(),
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'UPDATE_DISPUTE_STATUS_ERROR',
          message: `Failed to update dispute status: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Get platform statistics
   */
  async getPlatformStats(req: AuthRequest, res: Response): Promise<void> {
    try {
      // Get escrow statistics
      const escrowStats = await this.escrowService.getEscrowStats();

      // Get user statistics
      const totalUsers = await User.countDocuments();
      const activeUsers = await User.countDocuments({
        totalEscrows: { $gt: 0 }
      });

      // Get dispute statistics
      const disputeStats = await Dispute.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]);

      // Get recent activity
      const recentEscrows = await Escrow.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .select('title amount currency status createdAt clientAddress freelancerAddress');

      const recentDisputes = await Dispute.find()
        .sort({ createdAt: -1 })
        .limit(10)
        .populate('escrowId', 'title amount currency');

      res.json({
        success: true,
        data: {
          escrows: escrowStats,
          users: {
            total: totalUsers,
            active: activeUsers
          },
          disputes: disputeStats,
          recentActivity: {
            escrows: recentEscrows,
            disputes: recentDisputes
          }
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'GET_PLATFORM_STATS_ERROR',
          message: `Failed to get platform statistics: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Get all users with pagination
   */
  async getUsers(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { limit = 20, offset = 0, search } = req.query;

      let query: any = {};
      if (search) {
        query = {
          $or: [
            { stellarAddress: { $regex: search, $options: 'i' } },
            { email: { $regex: search, $options: 'i' } },
            { username: { $regex: search, $options: 'i' } }
          ]
        };
      }

      const users = await User.find(query)
        .sort({ createdAt: -1 })
        .limit(parseInt(limit as string))
        .skip(parseInt(offset as string));

      const total = await User.countDocuments(query);

      res.json({
        success: true,
        data: {
          users: users.map(u => u.toJSON()),
          pagination: {
            limit: parseInt(limit as string),
            offset: parseInt(offset as string),
            total
          }
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'GET_USERS_ERROR',
          message: `Failed to get users: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Get user details by address
   */
  async getUserDetails(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { address } = req.params;

      const user = await User.findOne({ stellarAddress: address });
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

      // Get user's escrows
      const escrows = await Escrow.find({
        $or: [
          { clientAddress: address },
          { freelancerAddress: address }
        ]
      }).sort({ createdAt: -1 });

      // Get user's disputes
      const disputes = await Dispute.find({
        initiatorAddress: address
      }).populate('escrowId', 'title amount currency');

      res.json({
        success: true,
        data: {
          user: user.toJSON(),
          escrows: escrows.map(e => e.toJSON()),
          disputes: disputes.map(d => d.toJSON()),
          stats: {
            totalEscrows: escrows.length,
            asClient: escrows.filter(e => e.clientAddress === address).length,
            asFreelancer: escrows.filter(e => e.freelancerAddress === address).length,
            disputesInitiated: disputes.length
          }
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'GET_USER_DETAILS_ERROR',
          message: `Failed to get user details: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }

  /**
   * Handle expired escrows (manual trigger)
   */
  async handleExpiredEscrows(req: AuthRequest, res: Response): Promise<void> {
    try {
      await this.escrowService.handleExpiredEscrows();

      res.json({
        success: true,
        data: {
          message: 'Expired escrows processed successfully'
        },
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          code: 'HANDLE_EXPIRED_ERROR',
          message: `Failed to handle expired escrows: ${error}`
        },
        timestamp: new Date().toISOString()
      });
    }
  }
}

export default AdminController;
