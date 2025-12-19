import mongoose, { Schema, Document } from 'mongoose';

export interface IRewardMatrix {
  online_general: number;
  offline_general: number;
  groceries: number;
  rent: number;
  utilities: number;
  fuel: number;
  dining: number;
  travel: number;
  entertainment: number;
  [key: string]: number;
}

export interface IFees {
  joining: number;
  annual: number;
  waiver_spend: number;
}

export interface ICreditCard extends Document {
  card_name: string;
  bank_name: string;
  card_type: string;
  min_income: number;
  min_credit_score: number;
  fees: IFees;
  reward_matrix: IRewardMatrix;
  features: string[];
  welcome_bonus: number;
  milestone_benefits: Array<{
    spend_amount: number;
    benefit_value: number;
    description: string;
  }>;
  card_image_url?: string;
  apply_url: string;
  best_for: string[];
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

const CreditCardSchema: Schema = new Schema(
  {
    card_name: { type: String, required: true },
    bank_name: { type: String, required: true },
    card_type: { 
      type: String, 
      enum: ['entry', 'mid-tier', 'premium', 'super-premium'],
      default: 'entry'
    },
    min_income: { type: Number, required: true },
    min_credit_score: { type: Number, default: 650 },
    fees: {
      joining: { type: Number, default: 0 },
      annual: { type: Number, default: 0 },
      waiver_spend: { type: Number, default: 0 }
    },
    reward_matrix: {
      online_general: { type: Number, default: 0 },
      offline_general: { type: Number, default: 0 },
      groceries: { type: Number, default: 0 },
      rent: { type: Number, default: 0 },
      utilities: { type: Number, default: 0 },
      fuel: { type: Number, default: 0 },
      dining: { type: Number, default: 0 },
      travel: { type: Number, default: 0 },
      entertainment: { type: Number, default: 0 }
    },
    features: [{ type: String }],
    welcome_bonus: { type: Number, default: 0 },
    milestone_benefits: [{
      spend_amount: Number,
      benefit_value: Number,
      description: String
    }],
    card_image_url: { type: String },
    apply_url: { type: String, required: true },
    best_for: [{ type: String }],
    is_active: { type: Boolean, default: true }
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
  }
);

// Indexes for better query performance
CreditCardSchema.index({ bank_name: 1, card_name: 1 });
CreditCardSchema.index({ min_income: 1, min_credit_score: 1 });
CreditCardSchema.index({ is_active: 1 });

export default mongoose.model<ICreditCard>('CreditCard', CreditCardSchema);

