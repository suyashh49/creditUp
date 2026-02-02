import mongoose, { Schema, Document } from 'mongoose';

// Card Approval Factors interface
export interface ICardApprovalFactors extends Document {
    card_name: string;
    bank_name: string;
    preferred_employment_types: string[];
    preferred_age_range: {
        min: number;
        max: number;
    };
    min_credit_history_months: number;
    salary_account_bonus: boolean;
    new_to_credit_friendly: boolean;
    approval_difficulty_score: number; // 1-10, higher = harder to get
    data_confidence_score: number; // 0-100, how confident we are in this data
    last_scraped_at: Date;
    created_at: Date;
    updated_at: Date;
}

const CardApprovalFactorsSchema: Schema = new Schema(
    {
        card_name: { type: String, required: true },
        bank_name: { type: String, required: true },

        preferred_employment_types: [{
            type: String,
            enum: ['salaried_private', 'salaried_government', 'self_employed', 'private_sector']
        }],

        preferred_age_range: {
            min: { type: Number, default: 21 },
            max: { type: Number, default: 60 }
        },

        min_credit_history_months: { type: Number, default: 6 },
        salary_account_bonus: { type: Boolean, default: false },
        new_to_credit_friendly: { type: Boolean, default: false },
        approval_difficulty_score: {
            type: Number,
            min: 1,
            max: 10,
            default: 5
        },
        data_confidence_score: {
            type: Number,
            min: 0,
            max: 100,
            default: 50
        },
        last_scraped_at: { type: Date, default: Date.now }
    },
    {
        timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' }
    }
);

// Composite unique index on card_name + bank_name
CardApprovalFactorsSchema.index(
    { card_name: 1, bank_name: 1 },
    { unique: true }
);

// Index for lookup performance
CardApprovalFactorsSchema.index({ bank_name: 1 });
CardApprovalFactorsSchema.index({ approval_difficulty_score: 1 });

export default mongoose.model<ICardApprovalFactors>('CardApprovalFactors', CardApprovalFactorsSchema);

