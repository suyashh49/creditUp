import mongoose, { Schema, Document } from 'mongoose';

// Fee structure with fuel surcharge waiver
export interface IFuelSurchargeWaiver {
  enabled: boolean;
  max_waiver_per_month: number;
  threshold_text: string;
}

export interface IFees {
  joining: number;
  annual: number;
  waiver_spend: number;
  late_payment_summary: string;
  cash_withdrawal_limit: number;
  forex_markup: number;
  fuel_surcharge_waiver: IFuelSurchargeWaiver;
}

// Reward conversion details
export interface IRewardConversion {
  points_name: string;
  points_per_100_spent: number;
  monetary_value_per_point: number;
  redemption_partners: string[];
}

// Accelerated spend structure
export interface IAcceleratedSpend {
  category: string;
  threshold: number;
  boosted_rate: number;
}

// Reward matrix with all category rates
export interface IRewardMatrix {
  online_general: number;
  offline_general: number;
  dining: number;
  fuel: number;
  travel: number;
  utilities: number;
  groceries: number;
  rent: number;
  entertainment: number;
  welcome_bonus: number;
  accelerated_spend?: IAcceleratedSpend;
  [key: string]: number | IAcceleratedSpend | undefined;
}

// Shared capping rules
export interface ISharedCappingRule {
  categories: string[];
  cap_amount: number;
  description: string;
}

// Reward caps structure
export interface IRewardCaps {
  overall_monthly_cap: number; // -1 means unlimited
  category_caps: {
    dining?: number;
    grocery?: number;
    utilities?: number;
    fuel?: number;
    travel?: number;
    entertainment?: number;
    online_general?: number;
    offline_general?: number;
    rent?: number;
    [key: string]: number | undefined;
  };
  shared_capping_rules: ISharedCappingRule[];
}

// Lounge access details
export interface ILoungeAccess {
  domestic: {
    visits_per_year: number;
    program: string;
  };
  international: {
    visits_per_year: number;
    program: string;
  };
}

// Insurance benefits
export interface IInsuranceBenefits {
  air_accident_cover: string;
  travel_medical_cover: string;
  lost_card_liability: string;
}

// Main Credit Card interface
export interface ICreditCard extends Document {
  card_name: string;
  bank_name: string;
  network: 'Visa' | 'Mastercard' | 'RuPay' | 'Diners' | 'Amex' | 'NA';
  card_type: 'Entry' | 'Premium' | 'Super Premium';
  is_active: boolean;
  fees: IFees;
  reward_conversion: IRewardConversion;
  reward_matrix: IRewardMatrix;
  reward_caps: IRewardCaps;
  lounge_access: ILoungeAccess;
  insurance_benefits: IInsuranceBenefits;
  exclusions: string[];
  features: string[];
  min_income: string;
  min_credit_score: number;
  apply_url: string;
  credit_card_image: string;
  best_for: string[];
  created_at: Date;
  updated_at: Date;
}

const CreditCardSchema: Schema = new Schema(
  {
    card_name: { type: String, required: true },
    bank_name: { type: String, required: true },
    network: {
      type: String,
      default: 'NA'
    },
    card_type: {
      type: String,
      default: 'Entry'
    },
    is_active: { type: Boolean, default: true },

    fees: {
      joining: { type: Number, default: null },
      annual: { type: Number, default: null },
      waiver_spend: { type: Number, default: null },
      late_payment_summary: { type: String, default: 'NA' },
      cash_withdrawal_limit: { type: Number, default: null },
      forex_markup: { type: Number, default: null },
      fuel_surcharge_waiver: {
        enabled: { type: Boolean, default: false },
        max_waiver_per_month: { type: Number, default: 0 },
        threshold_text: { type: String, default: 'NA' }
      }
    },

    reward_conversion: {
      points_name: { type: String, default: 'Reward Points' },
      points_per_100_spent: { type: Number, default: null },
      monetary_value_per_point: { type: Number, default: null },
      redemption_partners: [{ type: String }]
    },

    reward_matrix: {
      online_general: { type: Number, default: 0 },
      offline_general: { type: Number, default: 0 },
      dining: { type: Number, default: 0 },
      fuel: { type: Number, default: 0 },
      travel: { type: Number, default: 0 },
      utilities: { type: Number, default: 0 },
      groceries: { type: Number, default: 0 },
      rent: { type: Number, default: 0 },
      entertainment: { type: Number, default: 0 },
      welcome_bonus: { type: Number, default: 0 },
      accelerated_spend: {
        category: { type: String, default: '' },
        threshold: { type: Number, default: 0 },
        boosted_rate: { type: Number, default: 0 }
      }
    },

    reward_caps: {
      overall_monthly_cap: { type: Number, default: null }, // -1 means unlimited
      category_caps: {
        type: Map,
        of: Number,
        default: {}
      },
      shared_capping_rules: [{
        categories: [{ type: String }],
        cap_amount: { type: Number },
        description: { type: String }
      }]
    },

    lounge_access: {
      domestic: {
        visits_per_year: { type: Number, default: 0 },
        program: { type: String, default: 'NA' }
      },
      international: {
        visits_per_year: { type: Number, default: 0 },
        program: { type: String, default: 'NA' }
      }
    },

    insurance_benefits: {
      air_accident_cover: { type: String, default: 'NA' },
      travel_medical_cover: { type: String, default: 'NA' },
      lost_card_liability: { type: String, default: 'NA' }
    },

    exclusions: [{ type: String }],
    features: [{ type: String }],
    min_income: { type: String, default: 'NA' },
    min_credit_score: { type: Number, default: null },
    apply_url: { type: String, required: true },
    credit_card_image: { type: String, default: 'NA' },
    best_for: [{ type: String }]
  },
  {
    timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
  }
);

// Indexes for better query performance
CreditCardSchema.index({ bank_name: 1, card_name: 1 });
CreditCardSchema.index({ min_income: 1, min_credit_score: 1 });
CreditCardSchema.index({ is_active: 1 });
CreditCardSchema.index({ network: 1 });
CreditCardSchema.index({ card_type: 1 });

export default mongoose.model<ICreditCard>('CreditCard', CreditCardSchema);

