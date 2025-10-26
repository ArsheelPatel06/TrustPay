import nodemailer from 'nodemailer';
import { Server as SocketIOServer } from 'socket.io';
import { EscrowDocument, WorkSubmissionDocument, DisputeDocument, User } from '@/models';
import config from '@/config';

export interface NotificationData {
  userId: string;
  escrowId: string;
  type: string;
  title: string;
  message: string;
  data?: any;
}

export class NotificationService {
  private emailTransporter: nodemailer.Transporter;
  private io: SocketIOServer | null = null;

  constructor() {
    // Initialize email transporter
    this.emailTransporter = nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      secure: config.email.port === 465,
      auth: {
        user: config.email.user,
        pass: config.email.pass,
      },
    });
  }

  /**
   * Set Socket.IO server instance for real-time notifications
   */
  setSocketIO(io: SocketIOServer): void {
    this.io = io;
  }

  /**
   * Send notification via multiple channels
   */
  async sendNotification(notification: NotificationData): Promise<void> {
    try {
      // Send real-time notification via Socket.IO
      await this.sendRealtimeNotification(notification);

      // Send email notification
      await this.sendEmailNotification(notification);

      // Store notification in database (optional)
      await this.storeNotification(notification);
    } catch (error) {
      console.error('Failed to send notification:', error);
    }
  }

  /**
   * Send real-time notification via Socket.IO
   */
  private async sendRealtimeNotification(notification: NotificationData): Promise<void> {
    if (this.io) {
      // Send to specific user room
      this.io.to(`user_${notification.userId}`).emit('notification', {
        type: notification.type,
        title: notification.title,
        message: notification.message,
        data: notification.data,
        timestamp: new Date().toISOString(),
      });
    }
  }

  /**
   * Send email notification
   */
  private async sendEmailNotification(notification: NotificationData): Promise<void> {
    try {
      // Get user email
      const user = await User.findOne({ stellarAddress: notification.userId });
      if (!user?.email) {
        return; // Skip if no email provided
      }

      const mailOptions = {
        from: config.email.user,
        to: user.email,
        subject: `TrustPay: ${notification.title}`,
        html: this.generateEmailTemplate(notification),
      };

      await this.emailTransporter.sendMail(mailOptions);
    } catch (error) {
      console.error('Failed to send email notification:', error);
    }
  }

  /**
   * Store notification in database
   */
  private async storeNotification(notification: NotificationData): Promise<void> {
    // Implementation would depend on having a Notification model
    // For now, we'll skip this as it's not in the current schema
  }

  /**
   * Generate email template
   */
  private generateEmailTemplate(notification: NotificationData): string {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <title>TrustPay Notification</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4F46E5; color: white; padding: 20px; text-align: center; }
          .content { padding: 20px; background: #f9f9f9; }
          .footer { padding: 20px; text-align: center; color: #666; font-size: 12px; }
          .button { 
            display: inline-block; 
            padding: 10px 20px; 
            background: #4F46E5; 
            color: white; 
            text-decoration: none; 
            border-radius: 5px; 
            margin: 10px 0;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>TrustPay</h1>
            <p>Decentralized Freelancing Escrow</p>
          </div>
          <div class="content">
            <h2>${notification.title}</h2>
            <p>${notification.message}</p>
            ${notification.data?.escrowId ? `
              <p><strong>Escrow ID:</strong> ${notification.data.escrowId}</p>
            ` : ''}
            <a href="https://trustpay.app/escrow/${notification.escrowId}" class="button">
              View Escrow
            </a>
          </div>
          <div class="footer">
            <p>This is an automated message from TrustPay. Please do not reply to this email.</p>
            <p>&copy; 2024 TrustPay. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Send escrow created notification
   */
  async sendEscrowCreatedNotification(escrow: EscrowDocument): Promise<void> {
    // Notify client
    await this.sendNotification({
      userId: escrow.clientAddress,
      escrowId: escrow.id,
      type: 'escrow_created',
      title: 'Escrow Created Successfully',
      message: `Your escrow "${escrow.title}" has been created. Please fund the escrow account to activate it.`,
      data: { escrowId: escrow.id, amount: escrow.amount, currency: escrow.currency }
    });

    // Notify freelancer
    await this.sendNotification({
      userId: escrow.freelancerAddress,
      escrowId: escrow.id,
      type: 'escrow_created',
      title: 'New Escrow Assignment',
      message: `You have been assigned to work on "${escrow.title}". The client will fund the escrow shortly.`,
      data: { escrowId: escrow.id, amount: escrow.amount, currency: escrow.currency }
    });
  }

  /**
   * Send escrow funded notification
   */
  async sendEscrowFundedNotification(escrow: EscrowDocument): Promise<void> {
    // Notify freelancer
    await this.sendNotification({
      userId: escrow.freelancerAddress,
      escrowId: escrow.id,
      type: 'escrow_funded',
      title: 'Escrow Funded - Work Can Begin',
      message: `The escrow for "${escrow.title}" has been funded. You can now start working on the project.`,
      data: { escrowId: escrow.id, deadline: escrow.deadline }
    });

    // Notify client
    await this.sendNotification({
      userId: escrow.clientAddress,
      escrowId: escrow.id,
      type: 'escrow_funded',
      title: 'Escrow Funded Successfully',
      message: `Your escrow "${escrow.title}" has been funded. The freelancer can now begin work.`,
      data: { escrowId: escrow.id, deadline: escrow.deadline }
    });
  }

  /**
   * Send work submitted notification
   */
  async sendWorkSubmittedNotification(
    escrow: EscrowDocument, 
    workSubmission: WorkSubmissionDocument
  ): Promise<void> {
    // Notify client
    await this.sendNotification({
      userId: escrow.clientAddress,
      escrowId: escrow.id,
      type: 'work_submitted',
      title: 'Work Submitted for Review',
      message: `The freelancer has submitted work for "${escrow.title}". Please review and approve or request changes.`,
      data: { 
        escrowId: escrow.id, 
        fileName: workSubmission.fileName,
        ipfsHash: workSubmission.ipfsHash,
        description: workSubmission.description
      }
    });

    // Notify freelancer
    await this.sendNotification({
      userId: escrow.freelancerAddress,
      escrowId: escrow.id,
      type: 'work_submitted',
      title: 'Work Submitted Successfully',
      message: `Your work for "${escrow.title}" has been submitted. Waiting for client approval.`,
      data: { escrowId: escrow.id, fileName: workSubmission.fileName }
    });
  }

  /**
   * Send payment released notification
   */
  async sendPaymentReleasedNotification(escrow: EscrowDocument): Promise<void> {
    // Notify freelancer
    await this.sendNotification({
      userId: escrow.freelancerAddress,
      escrowId: escrow.id,
      type: 'payment_released',
      title: 'Payment Released! 🎉',
      message: `Congratulations! Payment for "${escrow.title}" has been released to your wallet.`,
      data: { 
        escrowId: escrow.id, 
        amount: escrow.amount, 
        currency: escrow.currency 
      }
    });

    // Notify client
    await this.sendNotification({
      userId: escrow.clientAddress,
      escrowId: escrow.id,
      type: 'payment_released',
      title: 'Payment Released to Freelancer',
      message: `Payment for "${escrow.title}" has been successfully released to the freelancer.`,
      data: { escrowId: escrow.id, amount: escrow.amount, currency: escrow.currency }
    });
  }

  /**
   * Send dispute initiated notification
   */
  async sendDisputeInitiatedNotification(
    escrow: EscrowDocument, 
    dispute: DisputeDocument
  ): Promise<void> {
    const otherParty = dispute.initiatorAddress === escrow.clientAddress 
      ? escrow.freelancerAddress 
      : escrow.clientAddress;

    // Notify the other party
    await this.sendNotification({
      userId: otherParty,
      escrowId: escrow.id,
      type: 'dispute_initiated',
      title: 'Dispute Initiated',
      message: `A dispute has been initiated for "${escrow.title}". Our team will review the case.`,
      data: { 
        escrowId: escrow.id, 
        disputeId: dispute.id,
        reason: dispute.reason 
      }
    });

    // Notify admin/resolver
    if (config.admin.disputeResolverAddress) {
      await this.sendNotification({
        userId: config.admin.disputeResolverAddress,
        escrowId: escrow.id,
        type: 'dispute_initiated',
        title: 'New Dispute Requires Resolution',
        message: `A new dispute has been initiated for escrow "${escrow.title}". Please review and resolve.`,
        data: { 
          escrowId: escrow.id, 
          disputeId: dispute.id,
          reason: dispute.reason,
          initiator: dispute.initiatorAddress
        }
      });
    }
  }

  /**
   * Send dispute resolved notification
   */
  async sendDisputeResolvedNotification(
    escrow: EscrowDocument, 
    dispute: DisputeDocument
  ): Promise<void> {
    const resolutionMessage = this.getResolutionMessage(dispute.resolution!);

    // Notify client
    await this.sendNotification({
      userId: escrow.clientAddress,
      escrowId: escrow.id,
      type: 'dispute_resolved',
      title: 'Dispute Resolved',
      message: `The dispute for "${escrow.title}" has been resolved. ${resolutionMessage}`,
      data: { 
        escrowId: escrow.id, 
        disputeId: dispute.id,
        resolution: dispute.resolution 
      }
    });

    // Notify freelancer
    await this.sendNotification({
      userId: escrow.freelancerAddress,
      escrowId: escrow.id,
      type: 'dispute_resolved',
      title: 'Dispute Resolved',
      message: `The dispute for "${escrow.title}" has been resolved. ${resolutionMessage}`,
      data: { 
        escrowId: escrow.id, 
        disputeId: dispute.id,
        resolution: dispute.resolution 
      }
    });
  }

  /**
   * Send escrow expired notification
   */
  async sendEscrowExpiredNotification(escrow: EscrowDocument): Promise<void> {
    // Notify client
    await this.sendNotification({
      userId: escrow.clientAddress,
      escrowId: escrow.id,
      type: 'escrow_expired',
      title: 'Escrow Expired - Refund Processed',
      message: `The escrow "${escrow.title}" has expired and funds have been refunded to your wallet.`,
      data: { escrowId: escrow.id, amount: escrow.amount, currency: escrow.currency }
    });

    // Notify freelancer
    await this.sendNotification({
      userId: escrow.freelancerAddress,
      escrowId: escrow.id,
      type: 'escrow_expired',
      title: 'Escrow Expired',
      message: `The escrow "${escrow.title}" has expired. The deadline has passed and funds have been refunded to the client.`,
      data: { escrowId: escrow.id }
    });
  }

  /**
   * Send bulk notifications
   */
  async sendBulkNotifications(notifications: NotificationData[]): Promise<void> {
    const promises = notifications.map(notification => this.sendNotification(notification));
    await Promise.allSettled(promises);
  }

  /**
   * Get resolution message based on dispute resolution
   */
  private getResolutionMessage(resolution: string): string {
    switch (resolution) {
      case 'favor_client':
        return 'The resolution favors the client. Funds have been refunded.';
      case 'favor_freelancer':
        return 'The resolution favors the freelancer. Payment has been released.';
      case 'partial_refund':
        return 'A partial refund has been issued to both parties.';
      default:
        return 'The dispute has been resolved.';
    }
  }

  /**
   * Test email configuration
   */
  async testEmailConfig(): Promise<boolean> {
    try {
      await this.emailTransporter.verify();
      return true;
    } catch (error) {
      console.error('Email configuration test failed:', error);
      return false;
    }
  }
}

export default NotificationService;
