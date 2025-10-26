import mongoose, { Schema, Document } from 'mongoose';
import { User as IUser } from '@/types';

export interface UserDocument extends Omit<IUser, 'id'>, Document {
  id: string;
  updateReputation(rating: number): Promise<UserDocument>;
  incrementEscrowCount(successful?: boolean): Promise<UserDocument>;
}

const UserSchema = new Schema<UserDocument>({
  stellarAddress: {
    type: String,
    required: true,
    unique: true,
    index: true,
    validate: {
      validator: function(v: string) {
        // Basic Stellar address validation (starts with G and is 56 characters)
        return /^G[A-Z2-7]{55}$/.test(v);
      },
      message: 'Invalid Stellar address format'
    }
  },
  email: {
    type: String,
    unique: true,
    sparse: true,
    validate: {
      validator: function(v: string) {
        return !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
      },
      message: 'Invalid email format'
    }
  },
  username: {
    type: String,
    unique: true,
    sparse: true,
    minlength: 3,
    maxlength: 30,
    validate: {
      validator: function(v: string) {
        return !v || /^[a-zA-Z0-9_-]+$/.test(v);
      },
      message: 'Username can only contain letters, numbers, underscores, and hyphens'
    }
  },
  reputation: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalEscrows: {
    type: Number,
    default: 0,
    min: 0
  },
  successfulEscrows: {
    type: Number,
    default: 0,
    min: 0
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
UserSchema.index({ stellarAddress: 1 });
UserSchema.index({ email: 1 });
UserSchema.index({ username: 1 });
UserSchema.index({ reputation: -1 });

// Virtual for success rate
UserSchema.virtual('successRate').get(function() {
  return this.totalEscrows > 0 ? (this.successfulEscrows / this.totalEscrows) * 100 : 0;
});

// Methods
UserSchema.methods.updateReputation = function(rating: number) {
  const totalRatings = this.totalEscrows;
  const currentReputation = this.reputation;
  
  // Calculate new reputation using weighted average
  this.reputation = ((currentReputation * totalRatings) + rating) / (totalRatings + 1);
  
  return this.save();
};

UserSchema.methods.incrementEscrowCount = function(successful: boolean = false) {
  this.totalEscrows += 1;
  if (successful) {
    this.successfulEscrows += 1;
  }
  return this.save();
};

export const User = mongoose.model<UserDocument>('User', UserSchema);
