import { apiSlice } from './apiSlice';

export interface CardRecommendation {
  card_id: string;
  card_name: string;
  bank_name: string;
  card_type: string;
  total_rewards: number;
  annual_fee: number;
  joining_fee: number;
  net_annual_value: number;
  category_breakdown: any;
  features: string[];
  best_for: string[];
  card_image_url?: string;
  apply_url: string;
  fee_waiver_eligible: boolean;
}

export interface RecommendationResponse {
  success: boolean;
  message: string;
  data: {
    recommendations: CardRecommendation[];
    total_cards_analyzed: number;
    total_monthly_spend: number;
    total_annual_spend: number;
  };
}

export interface CompareCardsRequest {
  card_ids: string[];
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
    compareCards: builder.mutation<any, CompareCardsRequest>({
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

