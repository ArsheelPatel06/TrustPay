import mongoose, { Schema, Document } from 'mongoose';
import { WorkSubmission as IWorkSubmission } from '@/types';

export interface WorkSubmissionDocument extends Omit<IWorkSubmission, 'id'>, Document {
  id: string;
}

const WorkSubmissionSchema = new Schema<WorkSubmissionDocument>({
  escrowId: {
    type: String,
    required: true,
    ref: 'Escrow'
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
  ipfsHash: {
    type: String,
    required: true,
    validate: {
      validator: function(v: string) {
        // IPFS hash validation (CIDv0 or CIDv1)
        return /^(Qm[1-9A-HJ-NP-Za-km-z]{44}|b[A-Za-z2-7]{58}|B[A-Z2-7]{58}|z[1-9A-HJ-NP-Za-km-z]{48}|F[0-9A-F]{50})$/.test(v);
      },
      message: 'Invalid IPFS hash format'
    }
  },
  fileName: {
    type: String,
    required: true,
    maxlength: 255,
    trim: true
  },
  fileSize: {
    type: Number,
    required: true,
    min: 1,
    max: 100 * 1024 * 1024 // 100MB limit
  },
  description: {
    type: String,
    required: true,
    minlength: 10,
    maxlength: 1000,
    trim: true
  },
  submittedAt: {
    type: Date,
    default: Date.now,
    required: true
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
WorkSubmissionSchema.index({ escrowId: 1 });
WorkSubmissionSchema.index({ freelancerAddress: 1 });
WorkSubmissionSchema.index({ submittedAt: -1 });
WorkSubmissionSchema.index({ ipfsHash: 1 });

// Compound indexes
WorkSubmissionSchema.index({ escrowId: 1, freelancerAddress: 1 });

// Virtual for file size in human readable format
WorkSubmissionSchema.virtual('fileSizeFormatted').get(function() {
  const bytes = this.fileSize;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  
  if (bytes === 0) return '0 Bytes';
  
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
});

// Virtual for IPFS gateway URL
WorkSubmissionSchema.virtual('ipfsUrl').get(function() {
  return `https://ipfs.io/ipfs/${this.ipfsHash}`;
});

// Methods
WorkSubmissionSchema.methods.getDownloadUrl = function(gateway?: string) {
  const baseGateway = gateway || 'https://ipfs.io/ipfs/';
  return `${baseGateway}${this.ipfsHash}`;
};

WorkSubmissionSchema.methods.isValidSubmission = function() {
  return this.ipfsHash && this.fileName && this.fileSize > 0 && this.description;
};

// Static methods
WorkSubmissionSchema.statics.findByEscrow = function(escrowId: string) {
  return this.findOne({ escrowId }).exec();
};

WorkSubmissionSchema.statics.findByFreelancer = function(freelancerAddress: string, limit: number = 10) {
  return this.find({ freelancerAddress })
    .sort({ submittedAt: -1 })
    .limit(limit)
    .exec();
};

export const WorkSubmission = mongoose.model<WorkSubmissionDocument>('WorkSubmission', WorkSubmissionSchema);
