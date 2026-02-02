import { apiSlice } from './apiSlice';
import { LoungeAccess, InsuranceBenefits } from './cardService';

// Category breakdown in recommendation
export interface CategoryBreakdown {
  monthly_spend: number;
  annual_spend: number;
  reward_rate: number;
  raw_reward: number;
  capped_reward: number;
}

// Card recommendation interface
export interface CardRecommendation {
  card_id: string;
  card_name: string;
  bank_name: string;
  network: string;
  card_type: string;
  total_rewards: number;
  capped_total_rewards: number;
  fuel_surcharge_savings: number;
  annual_fee: number;
  joining_fee: number;
  net_annual_value: number;
  category_breakdown: { [key: string]: CategoryBreakdown };
  features: string[];
  best_for: string[];
  card_image_url?: string;
  credit_card_image?: string;
  apply_url: string;
  fee_waiver_eligible: boolean;
  lounge_access?: LoungeAccess;
  insurance_benefits?: InsuranceBenefits;
  exclusions: string[];
}

// Recommendation response interface
export interface RecommendationResponse {
  success: boolean;
  message: string;
  data: {
    recommendations: CardRecommendation[];
    total_cards_analyzed: number;
    eligible_cards_count: number;
    total_monthly_spend: number;
    total_annual_spend: number;
  };
}

// Compare cards request interface
export interface CompareCardsRequest {
  card_ids: string[];
}

// Card comparison response
export interface CardComparison {
  card_id: string;
  card_name: string;
  bank_name: string;
  network: string;
  card_type: string;
  total_rewards: number;
  fuel_surcharge_savings: number;
  annual_fee: number;
  joining_fee: number;
  net_value: number;
  reward_matrix: any;
  reward_caps: any;
  category_breakdown: { [key: string]: CategoryBreakdown };
  features: string[];
  min_income: string;
  min_credit_score: number;
  best_for: string[];
  apply_url: string;
  lounge_access?: LoungeAccess;
  insurance_benefits?: InsuranceBenefits;
  exclusions: string[];
  fees: any;
}

export interface CompareCardsResponse {
  success: boolean;
  data: {
    comparison: CardComparison[];
    user_annual_spend: number;
  };
}

export const recommendationApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getRecommendations: builder.query<RecommendationResponse, void>({
      query: () => ({
        url: '/recommend/calculate',
        method: 'POST',
      }),
      providesTags: ['Recommendations'],
    }),
    compareCards: builder.mutation<CompareCardsResponse, CompareCardsRequest>({
      query: (data) => ({
        url: '/recommend/compare',
        method: 'POST',
        body: data,
      }),
    }),
  }),
});

export const {
  useGetRecommendationsQuery,
  useLazyGetRecommendationsQuery,
  useCompareCardsMutation,
} = recommendationApi;

