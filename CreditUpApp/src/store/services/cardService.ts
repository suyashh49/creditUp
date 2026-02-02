import { apiSlice } from './apiSlice';

// Fuel surcharge waiver interface
export interface FuelSurchargeWaiver {
  enabled: boolean;
  max_waiver_per_month: number;
  threshold_text: string;
}

// Fees interface
export interface CardFees {
  joining: number;
  annual: number;
  waiver_spend: number;
  late_payment_summary: string;
  cash_withdrawal_limit: number;
  forex_markup: number;
  fuel_surcharge_waiver: FuelSurchargeWaiver;
}

// Reward conversion interface
export interface RewardConversion {
  points_name: string;
  points_per_100_spent: number;
  monetary_value_per_point: number;
  redemption_partners: string[];
}

// Accelerated spend interface
export interface AcceleratedSpend {
  category: string;
  threshold: number;
  boosted_rate: number;
}

// Reward matrix interface
export interface RewardMatrix {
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
  accelerated_spend?: AcceleratedSpend;
}

// Shared capping rule interface
export interface SharedCappingRule {
  categories: string[];
  cap_amount: number;
  description: string;
}

// Reward caps interface
export interface RewardCaps {
  overall_monthly_cap: number;
  category_caps: { [key: string]: number };
  shared_capping_rules: SharedCappingRule[];
}

// Lounge access interface
export interface LoungeAccess {
  domestic: {
    visits_per_year: number;
    program: string;
  };
  international: {
    visits_per_year: number;
    program: string;
  };
}

// Insurance benefits interface
export interface InsuranceBenefits {
  air_accident_cover: string;
  travel_medical_cover: string;
  lost_card_liability: string;
}

// Main CreditCard interface
export interface CreditCard {
  _id: string;
  card_name: string;
  bank_name: string;
  network: 'Visa' | 'Mastercard' | 'RuPay' | 'Diners' | 'Amex' | 'NA';
  card_type: 'Entry' | 'Premium' | 'Super Premium';
  is_active: boolean;
  fees: CardFees;
  reward_conversion: RewardConversion;
  reward_matrix: RewardMatrix;
  reward_caps: RewardCaps;
  lounge_access: LoungeAccess;
  insurance_benefits: InsuranceBenefits;
  exclusions: string[];
  features: string[];
  min_income: string;
  min_credit_score: number;
  apply_url: string;
  credit_card_image: string;
  best_for: string[];
  created_at?: string;
  updated_at?: string;
}

export interface CardsResponse {
  success: boolean;
  data: {
    cards: CreditCard[];
    count: number;
  };
}

export interface CardResponse {
  success: boolean;
  data: {
    card: CreditCard;
  };
}

export const cardApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getAllCards: builder.query<CardsResponse, any>({
      query: (params) => ({
        url: '/cards',
        params,
      }),
      providesTags: ['Cards'],
    }),
    getCardById: builder.query<CardResponse, string>({
      query: (id) => `/cards/${id}`,
    }),
    getBanks: builder.query<any, void>({
      query: () => '/cards/banks',
    }),
  }),
});

export const {
  useGetAllCardsQuery,
  useGetCardByIdQuery,
  useGetBanksQuery,
} = cardApi;

