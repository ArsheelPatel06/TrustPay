import mongoose, { Schema, Document } from 'mongoose';
import { Escrow as IEscrow, EscrowStatus } from '@/types';

export interface EscrowDocument extends Omit<IEscrow, 'id'>, Document {
  id: string;
  canBeApproved(): boolean;
  canBeDisputed(): boolean;
  canBeCancelled(): boolean;
  updateStatus(newStatus: EscrowStatus): Promise<EscrowDocument>;
  isExpired: boolean;
  isActive: boolean;
}

const EscrowSchema = new Schema<EscrowDocument>({
  clientAddress: {
    type: String,
    required: true,
    validate: {
      validator: function(v: string) {
        return /^G[A-Z2-7]{55}$/.test(v);
      },
      message: 'Invalid client Stellar address format'
    }
  },
  freelancerAddress: {
    type: String,
    required: true,
    validate: {
      validator: function(v: string) {
        return /^G[A-Z2-7]{55}$/.test(v);
      },
      message: 'Invalid freelancer Stellar address format'
    }
  },
  amount: {
    type: String,
    required: true,
    validate: {
      validator: function(v: string) {
        const num = parseFloat(v);
        return !isNaN(num) && num > 0;
      },
      message: 'Amount must be a positive number'
    }
  },
  currency: {
    type: String,
    required: true,
    default: 'USDC',
    enum: ['USDC', 'XLM', 'EURC', 'AUDD', 'GYEN', 'ZUSD']
  },
  title: {
    type: String,
    required: true,
    minlength: 5,
    maxlength: 200,
    trim: true
  },
  description: {
    type: String,
    required: true,
    minlength: 10,
    maxlength: 2000,
    trim: true
  },
  status: {
    type: String,
    enum: Object.values(EscrowStatus),
    default: EscrowStatus.CREATED,
    required: true
  },
  stellarTxHash: {
    type: String,
    validate: {
      validator: function(v: string) {
        return !v || /^[a-f0-9]{64}$/.test(v);
      },
      message: 'Invalid Stellar transaction hash format'
    }
  },
  escrowAccountId: {
    type: String,
    validate: {
      validator: function(v: string) {
        return !v || /^G[A-Z2-7]{55}$/.test(v);
      },
      message: 'Invalid escrow account ID format'
    }
  },
  deadline: {
    type: Date,
    required: true,
    validate: {
      validator: function(v: Date) {
        return v > new Date();
      },
      message: 'Deadline must be in the future'
    }
  },
  workSubmission: {
    type: Schema.Types.ObjectId,
    ref: 'WorkSubmission'
  },
  dispute: {
    type: Schema.Types.ObjectId,
    ref: 'Dispute'
  },
  platformFee: {
    type: String,
    required: true,
    validate: {
      validator: function(v: string) {
        const num = parseFloat(v);
        return !isNaN(num) && num >= 0;
      },
      message: 'Platform fee must be a non-negative number'
    }
  }
}, {
  timestamps: true,
  toJSON: {
    transform: function(doc: any, ret: any) {
      ret.id = ret._id.toString();
      delete ret._id;
      delete ret.__v;
      return ret;
    }
  }
});

// Indexes
EscrowSchema.index({ clientAddress: 1 });
EscrowSchema.index({ freelancerAddress: 1 });
EscrowSchema.index({ status: 1 });
EscrowSchema.index({ deadline: 1 });
EscrowSchema.index({ createdAt: -1 });
EscrowSchema.index({ stellarTxHash: 1 });
EscrowSchema.index({ escrowAccountId: 1 });

// Compound indexes
EscrowSchema.index({ clientAddress: 1, status: 1 });
EscrowSchema.index({ freelancerAddress: 1, status: 1 });
EscrowSchema.index({ status: 1, deadline: 1 });

// Virtual for total amount including platform fee
EscrowSchema.virtual('totalAmount').get(function() {
  const amount = parseFloat(this.amount);
  const fee = parseFloat(this.platformFee);
  return (amount + fee).toString();
});

// Virtual for checking if escrow is expired
EscrowSchema.virtual('isExpired').get(function() {
  return new Date() > this.deadline;
});

// Virtual for checking if escrow is active
EscrowSchema.virtual('isActive').get(function() {
  const activeStatuses = [
    EscrowStatus.CREATED,
    EscrowStatus.FUNDED,
    EscrowStatus.WORK_SUBMITTED,
    EscrowStatus.DISPUTED
  ];
  return activeStatuses.includes(this.status);
});

// Methods
EscrowSchema.methods.canBeApproved = function() {
  return this.status === EscrowStatus.WORK_SUBMITTED && !this.isExpired;
};

EscrowSchema.methods.canBeDisputed = function() {
  const disputeableStatuses = [
    EscrowStatus.FUNDED,
    EscrowStatus.WORK_SUBMITTED
  ];
  return disputeableStatuses.includes(this.status) && !this.isExpired;
};

EscrowSchema.methods.canBeCancelled = function() {
  const cancellableStatuses = [
    EscrowStatus.CREATED,
    EscrowStatus.FUNDED
  ];
  return cancellableStatuses.includes(this.status);
};

EscrowSchema.methods.updateStatus = function(newStatus: EscrowStatus) {
  this.status = newStatus;
  return this.save();
};

// Pre-save middleware
EscrowSchema.pre('save', function(next) {
  // Validate that client and freelancer are different
  if (this.clientAddress === this.freelancerAddress) {
    next(new Error('Client and freelancer addresses must be different'));
    return;
  }
  
  // Auto-expire escrows that are past deadline
  if ((this as any).isExpired && (this as any).isActive) {
    this.status = EscrowStatus.EXPIRED;
  }
  
  next();
});

export const Escrow = mongoose.model<EscrowDocument>('Escrow', EscrowSchema);
