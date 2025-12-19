import { apiSlice } from './apiSlice';

export interface EligibilityCheckRequest {
  age: number;
  monthly_salary: number;
  employment_type: string;
  credit_score?: number;
}

export interface EligibilityResponse {
  success: boolean;
  data: {
    is_eligible: boolean;
    reasons?: string[];
    suggestions?: string[];
    recheck_date?: string;
    eligibility_criteria: {
      min_age: number;
      max_age: number;
      min_income: number;
      min_credit_score: number;
    };
  };
}

export const eligibilityApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    checkEligibility: builder.mutation<EligibilityResponse, EligibilityCheckRequest>({
      query: (data) => ({
        url: '/eligibility/check',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Profile'],
    }),
    getCreditScoreInfo: builder.query<any, void>({
      query: () => '/eligibility/credit-score-info',
    }),
  }),
});

export const {
  useCheckEligibilityMutation,
  useGetCreditScoreInfoQuery,
} = eligibilityApi;

