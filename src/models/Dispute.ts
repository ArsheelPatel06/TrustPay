import mongoose, { Schema, Document } from 'mongoose';
import { Dispute as IDispute, DisputeStatus, DisputeResolution } from '@/types';

export interface DisputeDocument extends Omit<IDispute, 'id'>, Document {
  id: string;
  canBeResolved(): boolean;
  resolve(resolution: DisputeResolution, resolverAddress: string): Promise<DisputeDocument>;
  updateStatus(newStatus: DisputeStatus): Promise<DisputeDocument>;
  addEvidence(evidenceUrl: string): Promise<DisputeDocument>;
  duration: number;
  durationHours: number;
  isActive: boolean;
  isResolved: boolean;
}

const DisputeSchema = new Schema<DisputeDocument>({
  escrowId: {
    type: String,
    required: true,
    ref: 'Escrow'
  },
  initiatorAddress: {
    type: String,
    required: true,
    validate: {
      validator: function(v: string) {
        return /^G[A-Z2-7]{55}$/.test(v);
      },
      message: 'Invalid initiator Stellar address format'
    }
  },
  reason: {
    type: String,
    required: true,
    minlength: 10,
    maxlength: 1000,
    trim: true
  },
  evidence: [{
    type: String,
    validate: {
      validator: function(v: string) {
        // Can be IPFS hash or URL
        return /^(https?:\/\/|Qm[1-9A-HJ-NP-Za-km-z]{44}|b[A-Za-z2-7]{58}|B[A-Z2-7]{58}|z[1-9A-HJ-NP-Za-km-z]{48}|F[0-9A-F]{50})/.test(v);
      },
      message: 'Evidence must be a valid URL or IPFS hash'
    }
  }],
  status: {
    type: String,
    enum: Object.values(DisputeStatus),
    default: DisputeStatus.INITIATED,
    required: true
  },
  resolution: {
    type: String,
    enum: Object.values(DisputeResolution),
    required: false
  },
  resolverAddress: {
    type: String,
    validate: {
      validator: function(v: string) {
        return !v || /^G[A-Z2-7]{55}$/.test(v);
      },
      message: 'Invalid resolver Stellar address format'
    }
  },
  resolvedAt: {
    type: Date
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
DisputeSchema.index({ escrowId: 1 });
DisputeSchema.index({ initiatorAddress: 1 });
DisputeSchema.index({ status: 1 });
DisputeSchema.index({ resolverAddress: 1 });
DisputeSchema.index({ createdAt: -1 });

// Compound indexes
DisputeSchema.index({ escrowId: 1, status: 1 });
DisputeSchema.index({ status: 1, createdAt: -1 });

// Virtual for dispute duration
DisputeSchema.virtual('duration').get(function(this: DisputeDocument) {
  const endTime = this.resolvedAt || new Date();
  return endTime.getTime() - this.createdAt.getTime();
});

// Virtual for dispute duration in hours
DisputeSchema.virtual('durationHours').get(function() {
  return Math.floor(this.duration / (1000 * 60 * 60));
});

// Virtual for checking if dispute is active
DisputeSchema.virtual('isActive').get(function() {
  const activeStatuses = [DisputeStatus.INITIATED, DisputeStatus.UNDER_REVIEW];
  return activeStatuses.includes(this.status);
});

// Virtual for checking if dispute is resolved
DisputeSchema.virtual('isResolved').get(function() {
  return this.status === DisputeStatus.RESOLVED;
});

// Methods
DisputeSchema.methods.canBeResolved = function() {
  const resolvableStatuses = [DisputeStatus.INITIATED, DisputeStatus.UNDER_REVIEW];
  return resolvableStatuses.includes(this.status);
};

DisputeSchema.methods.resolve = function(
  resolution: DisputeResolution,
  resolverAddress: string
) {
  this.resolution = resolution;
  this.resolverAddress = resolverAddress;
  this.status = DisputeStatus.RESOLVED;
  this.resolvedAt = new Date();
  return this.save();
};

DisputeSchema.methods.updateStatus = function(newStatus: DisputeStatus) {
  this.status = newStatus;
  if (newStatus === DisputeStatus.UNDER_REVIEW && !this.resolverAddress) {
    // Auto-assign resolver logic could go here
  }
  return this.save();
};

DisputeSchema.methods.addEvidence = function(evidenceUrl: string) {
  if (!this.evidence) {
    this.evidence = [];
  }
  this.evidence.push(evidenceUrl);
  return this.save();
};

// Static methods
DisputeSchema.statics.findActiveDisputes = function() {
  return this.find({
    status: { $in: [DisputeStatus.INITIATED, DisputeStatus.UNDER_REVIEW] }
  }).sort({ createdAt: -1 }).exec();
};

DisputeSchema.statics.findByEscrow = function(escrowId: string) {
  return this.findOne({ escrowId }).exec();
};

DisputeSchema.statics.findByResolver = function(resolverAddress: string, limit: number = 10) {
  return this.find({ resolverAddress })
    .sort({ resolvedAt: -1 })
    .limit(limit)
    .exec();
};

DisputeSchema.statics.getDisputeStats = function() {
  return this.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
        avgDuration: { 
          $avg: { 
            $subtract: [
              { $ifNull: ['$resolvedAt', new Date()] },
              '$createdAt'
            ]
          }
        }
      }
    }
  ]).exec();
};

// Pre-save middleware
DisputeSchema.pre('save', function(next) {
  // Auto-set resolvedAt when status changes to resolved
  if (this.status === DisputeStatus.RESOLVED && !this.resolvedAt) {
    this.resolvedAt = new Date();
  }
  
  // Validate that resolution is set when status is resolved
  if (this.status === DisputeStatus.RESOLVED && !this.resolution) {
    next(new Error('Resolution must be set when dispute is resolved'));
    return;
  }
  
  next();
});

export const Dispute = mongoose.model<DisputeDocument>('Dispute', DisputeSchema);
