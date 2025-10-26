import { 
  Escrow, 
  EscrowDocument, 
  User, 
  WorkSubmission, 
  Dispute 
} from '@/models';
import StellarService from './StellarService';
import IPFSService from './IPFSService';
import NotificationService from './NotificationService';
import { 
  EscrowStatus, 
  DisputeStatus, 
  DisputeResolution,
  CreateEscrowRequest,
  CreateEscrowResponse,
  SubmitWorkRequest,
  SubmitWorkResponse,
  ApproveWorkRequest,
  InitiateDisputeRequest,
  ResolveDisputeRequest
} from '@/types';
import config from '@/config';

export class EscrowService {
  private stellarService: StellarService;
  private ipfsService: IPFSService;
  private notificationService: NotificationService;

  constructor() {
    this.stellarService = new StellarService();
    this.ipfsService = new IPFSService();
    this.notificationService = new NotificationService();
  }

  /**
   * Create a new escrow
   */
  async createEscrow(
    clientAddress: string,
    request: CreateEscrowRequest
  ): Promise<CreateEscrowResponse> {
    try {
      // Validate addresses
      if (!this.stellarService.isValidStellarAddress(clientAddress)) {
        throw new Error('Invalid client Stellar address');
      }
      if (!this.stellarService.isValidStellarAddress(request.freelancerAddress)) {
        throw new Error('Invalid freelancer Stellar address');
      }

      // Validate amount
      const amount = parseFloat(request.amount);
      if (amount < config.escrow.minAmount || amount > config.escrow.maxAmount) {
        throw new Error(`Amount must be between ${config.escrow.minAmount} and ${config.escrow.maxAmount}`);
      }

      // Calculate platform fee
      const platformFee = (amount * config.escrow.platformFeePercentage / 100).toString();

      // Ensure users exist in database
      await this.ensureUserExists(clientAddress);
      await this.ensureUserExists(request.freelancerAddress);

      // Create escrow in database
      const escrow = new Escrow({
        clientAddress,
        freelancerAddress: request.freelancerAddress,
        amount: request.amount,
        currency: request.currency,
        title: request.title,
        description: request.description,
        deadline: new Date(request.deadline),
        platformFee,
        status: EscrowStatus.CREATED,
      });

      await escrow.save();

      // Create Stellar escrow account
      const stellarResult = await this.stellarService.createEscrowAccount(
        clientAddress,
        request.freelancerAddress,
        (amount + parseFloat(platformFee)).toString(),
        request.currency
      );

      // Update escrow with Stellar account info
      escrow.escrowAccountId = stellarResult.escrowAccountId;
      await escrow.save();

      // Send notification
      await this.notificationService.sendEscrowCreatedNotification(escrow);

      return {
        escrow: escrow.toJSON(),
        escrowAccountId: stellarResult.escrowAccountId,
        fundingInstructions: {
          accountId: stellarResult.escrowAccountId,
          amount: (amount + parseFloat(platformFee)).toString(),
          currency: request.currency,
          memo: `TrustPay Escrow ${escrow.id}`,
        },
      };
    } catch (error) {
      throw new Error(`Failed to create escrow: ${error}`);
    }
  }

  /**
   * Fund escrow (called when payment is detected)
   */
  async fundEscrow(escrowId: string, txHash: string): Promise<EscrowDocument> {
    try {
      const escrow = await Escrow.findById(escrowId);
      if (!escrow) {
        throw new Error('Escrow not found');
      }

      if (escrow.status !== EscrowStatus.CREATED) {
        throw new Error('Escrow is not in created status');
      }

      // Verify transaction on Stellar
      const tx = await this.stellarService.getTransaction(txHash);
      if (!tx.successful) {
        throw new Error('Transaction was not successful');
      }

      // Update escrow status
      escrow.status = EscrowStatus.FUNDED;
      escrow.stellarTxHash = txHash;
      await escrow.save();

      // Send notifications
      await this.notificationService.sendEscrowFundedNotification(escrow);

      return escrow;
    } catch (error) {
      throw new Error(`Failed to fund escrow: ${error}`);
    }
  }

  /**
   * Submit work for escrow
   */
  async submitWork(
    freelancerAddress: string,
    request: SubmitWorkRequest
  ): Promise<SubmitWorkResponse> {
    try {
      const escrow = await Escrow.findById(request.escrowId);
      if (!escrow) {
        throw new Error('Escrow not found');
      }

      // Validate freelancer
      if (escrow.freelancerAddress !== freelancerAddress) {
        throw new Error('Only the assigned freelancer can submit work');
      }

      if (escrow.status !== EscrowStatus.FUNDED) {
        throw new Error('Escrow must be funded before work submission');
      }

      if (escrow.isExpired) {
        throw new Error('Escrow has expired');
      }

      // Check if work already submitted
      const existingSubmission = await WorkSubmission.findOne({ escrowId: request.escrowId });
      if (existingSubmission) {
        throw new Error('Work has already been submitted for this escrow');
      }

      // Upload file to IPFS
      const fileBuffer = request.file.buffer;
      const ipfsResult = await this.ipfsService.uploadWorkSubmission(
        fileBuffer,
        request.file.originalname,
        {
          escrowId: request.escrowId,
          freelancerAddress,
          description: request.description,
          submittedAt: new Date(),
        }
      );

      // Create work submission record
      const workSubmission = new WorkSubmission({
        escrowId: request.escrowId,
        freelancerAddress,
        ipfsHash: ipfsResult.fileHash,
        fileName: request.file.originalname,
        fileSize: request.file.size,
        description: request.description,
      });

      await workSubmission.save();

      // Update escrow status
      escrow.status = EscrowStatus.WORK_SUBMITTED;
      escrow.workSubmission = workSubmission as any;
      await escrow.save();

      // Send notification to client
      await this.notificationService.sendWorkSubmittedNotification(escrow, workSubmission);

      return {
        workSubmission: workSubmission.toJSON(),
        ipfsHash: ipfsResult.fileHash,
      };
    } catch (error) {
      throw new Error(`Failed to submit work: ${error}`);
    }
  }

  /**
   * Approve work and release payment
   */
  async approveWork(
    clientAddress: string,
    request: ApproveWorkRequest
  ): Promise<{ success: boolean; txHash: string }> {
    try {
      const escrow = await Escrow.findById(request.escrowId).populate('workSubmission');
      if (!escrow) {
        throw new Error('Escrow not found');
      }

      // Validate client
      if (escrow.clientAddress !== clientAddress) {
        throw new Error('Only the client can approve work');
      }

      if (!escrow.canBeApproved()) {
        throw new Error('Work cannot be approved in current escrow state');
      }

      // Create release transaction
      const releaseXDR = await this.stellarService.createReleaseTransaction(
        escrow.escrowAccountId!,
        escrow.freelancerAddress,
        escrow.amount,
        escrow.currency
      );

      // Note: In a real implementation, you would need to handle the signing process
      // This might involve returning the XDR to the client for signing, or using
      // a more sophisticated multi-signature workflow

      // For now, we'll simulate the transaction submission
      // In practice, this would require both client and freelancer signatures
      
      // Update escrow status
      escrow.status = EscrowStatus.APPROVED;
      await escrow.save();

      // Update user statistics
      await this.updateUserStats(escrow.clientAddress, true);
      await this.updateUserStats(escrow.freelancerAddress, true);

      // Update reputation if rating provided
      if (request.rating) {
        const freelancer = await User.findOne({ stellarAddress: escrow.freelancerAddress });
        if (freelancer) {
          await (freelancer as any).updateReputation(request.rating);
        }
      }

      // Send notifications
      await this.notificationService.sendPaymentReleasedNotification(escrow);

      return {
        success: true,
        txHash: 'simulated-tx-hash', // In real implementation, this would be the actual tx hash
      };
    } catch (error) {
      throw new Error(`Failed to approve work: ${error}`);
    }
  }

  /**
   * Initiate dispute
   */
  async initiateDispute(
    initiatorAddress: string,
    request: InitiateDisputeRequest
  ): Promise<any> {
    try {
      const escrow = await Escrow.findById(request.escrowId);
      if (!escrow) {
        throw new Error('Escrow not found');
      }

      // Validate initiator
      if (escrow.clientAddress !== initiatorAddress && escrow.freelancerAddress !== initiatorAddress) {
        throw new Error('Only client or freelancer can initiate dispute');
      }

      if (!escrow.canBeDisputed()) {
        throw new Error('Dispute cannot be initiated in current escrow state');
      }

      // Check if dispute already exists
      const existingDispute = await Dispute.findOne({ escrowId: request.escrowId });
      if (existingDispute) {
        throw new Error('Dispute already exists for this escrow');
      }

      // Create dispute
      const dispute = new Dispute({
        escrowId: request.escrowId,
        initiatorAddress,
        reason: request.reason,
        evidence: request.evidence || [],
        status: DisputeStatus.INITIATED,
      });

      await dispute.save();

      // Update escrow status
      escrow.status = EscrowStatus.DISPUTED;
      escrow.dispute = dispute as any;
      await escrow.save();

      // Send notifications
      await this.notificationService.sendDisputeInitiatedNotification(escrow, dispute);

      return dispute;
    } catch (error) {
      throw new Error(`Failed to initiate dispute: ${error}`);
    }
  }

  /**
   * Resolve dispute (admin function)
   */
  async resolveDispute(
    resolverAddress: string,
    request: ResolveDisputeRequest
  ): Promise<{ success: boolean; txHash?: string }> {
    try {
      // Validate resolver authority
      if (resolverAddress !== config.admin.disputeResolverAddress) {
        throw new Error('Unauthorized to resolve disputes');
      }

      const dispute = await Dispute.findById(request.disputeId);
      if (!dispute) {
        throw new Error('Dispute not found');
      }

      if (!dispute.canBeResolved()) {
        throw new Error('Dispute cannot be resolved in current state');
      }

      const escrow = await Escrow.findById(dispute.escrowId);
      if (!escrow) {
        throw new Error('Associated escrow not found');
      }

      // Resolve dispute
      await dispute.resolve(request.resolution, resolverAddress);

      let txHash: string | undefined;

      // Execute resolution on Stellar
      switch (request.resolution) {
        case DisputeResolution.FAVOR_FREELANCER:
          // Release funds to freelancer
          const releaseXDR = await this.stellarService.createReleaseTransaction(
            escrow.escrowAccountId!,
            escrow.freelancerAddress,
            escrow.amount,
            escrow.currency
          );
          // txHash = await this.stellarService.submitTransaction(releaseXDR);
          escrow.status = EscrowStatus.RESOLVED;
          await this.updateUserStats(escrow.freelancerAddress, true);
          break;

        case DisputeResolution.FAVOR_CLIENT:
          // Refund to client
          const refundXDR = await this.stellarService.createRefundTransaction(
            escrow.escrowAccountId!,
            escrow.clientAddress,
            escrow.amount,
            escrow.currency
          );
          // txHash = await this.stellarService.submitTransaction(refundXDR);
          escrow.status = EscrowStatus.RESOLVED;
          break;

        case DisputeResolution.PARTIAL_REFUND:
          // Split funds (implementation depends on specific logic)
          const halfAmount = (parseFloat(escrow.amount) / 2).toString();
          // Implement partial refund logic
          escrow.status = EscrowStatus.RESOLVED;
          break;
      }

      await escrow.save();

      // Send notifications
      await this.notificationService.sendDisputeResolvedNotification(escrow, dispute);

      return {
        success: true,
        txHash,
      };
    } catch (error) {
      throw new Error(`Failed to resolve dispute: ${error}`);
    }
  }

  /**
   * Get escrow by ID
   */
  async getEscrow(escrowId: string): Promise<EscrowDocument | null> {
    return await Escrow.findById(escrowId)
      .populate('workSubmission')
      .populate('dispute')
      .exec();
  }

  /**
   * Get escrows for user
   */
  async getUserEscrows(
    userAddress: string,
    status?: EscrowStatus,
    limit: number = 20,
    offset: number = 0
  ): Promise<EscrowDocument[]> {
    const query: any = {
      $or: [
        { clientAddress: userAddress },
        { freelancerAddress: userAddress }
      ]
    };

    if (status) {
      query.status = status;
    }

    return await Escrow.find(query)
      .populate('workSubmission')
      .populate('dispute')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(offset)
      .exec();
  }

  /**
   * Get escrow statistics
   */
  async getEscrowStats(): Promise<any> {
    const stats = await Escrow.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: { $toDouble: '$amount' } },
        }
      }
    ]);

    const totalEscrows = await Escrow.countDocuments();
    const activeEscrows = await Escrow.countDocuments({
      status: { $in: [EscrowStatus.CREATED, EscrowStatus.FUNDED, EscrowStatus.WORK_SUBMITTED] }
    });

    return {
      totalEscrows,
      activeEscrows,
      statusBreakdown: stats,
    };
  }

  /**
   * Monitor expired escrows and handle them
   */
  async handleExpiredEscrows(): Promise<void> {
    try {
      const expiredEscrows = await Escrow.find({
        deadline: { $lt: new Date() },
        status: { $in: [EscrowStatus.CREATED, EscrowStatus.FUNDED, EscrowStatus.WORK_SUBMITTED] }
      });

      for (const escrow of expiredEscrows) {
        // Auto-refund expired escrows
        if (escrow.status === EscrowStatus.FUNDED || escrow.status === EscrowStatus.WORK_SUBMITTED) {
          try {
            const refundXDR = await this.stellarService.createRefundTransaction(
              escrow.escrowAccountId!,
              escrow.clientAddress,
              escrow.amount,
              escrow.currency
            );
            
            // In real implementation, submit the transaction
            // await this.stellarService.submitTransaction(refundXDR);
            
            escrow.status = EscrowStatus.EXPIRED;
            await escrow.save();

            await this.notificationService.sendEscrowExpiredNotification(escrow);
          } catch (error) {
            console.error(`Failed to process expired escrow ${escrow.id}:`, error);
          }
        } else {
          escrow.status = EscrowStatus.EXPIRED;
          await escrow.save();
        }
      }
    } catch (error) {
      console.error('Failed to handle expired escrows:', error);
    }
  }

  /**
   * Ensure user exists in database
   */
  private async ensureUserExists(stellarAddress: string): Promise<void> {
    const existingUser = await User.findOne({ stellarAddress });
    if (!existingUser) {
      const user = new User({ stellarAddress });
      await user.save();
    }
  }

  /**
   * Update user statistics
   */
  private async updateUserStats(stellarAddress: string, successful: boolean): Promise<void> {
    const user = await User.findOne({ stellarAddress });
    if (user) {
      await (user as any).incrementEscrowCount(successful);
    }
  }
}

export default EscrowService;
