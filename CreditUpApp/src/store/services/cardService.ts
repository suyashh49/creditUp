import { apiSlice } from './apiSlice';

export interface CreditCard {
  _id: string;
  card_name: string;
  bank_name: string;
  card_type: string;
  min_income: number;
  min_credit_score: number;
  fees: {
    joining: number;
    annual: number;
    waiver_spend: number;
  };
  reward_matrix: any;
  features: string[];
  welcome_bonus: number;
  milestone_benefits: any[];
  card_image_url?: string;
  apply_url: string;
  best_for: string[];
  is_active: boolean;
}

export interface CardsResponse {
  success: boolean;
  data: {
    cards: CreditCard[];
    count: number;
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
    getCardById: builder.query<any, string>({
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

