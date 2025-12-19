import { apiSlice } from './apiSlice';

export interface UserProfileResponse {
  success: boolean;
  data: {
    user: any;
    profile: any;
  };
}

export interface UpdateProfileRequest {
  monthly_salary?: number;
  employment_type?: string;
  credit_score?: number;
  age?: number;
  spending_data?: any;
}

export const userApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getUserProfile: builder.query<UserProfileResponse, void>({
      query: () => '/user/profile',
      providesTags: ['Profile'],
    }),
    updateProfile: builder.mutation<any, UpdateProfileRequest>({
      query: (data) => ({
        url: '/user/profile',
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Profile'],
    }),
    saveSpendingData: builder.mutation<any, { spending_data: any }>({
      query: (data) => ({
        url: '/user/spending',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Profile'],
    }),
  }),
});

export const {
  useGetUserProfileQuery,
  useUpdateProfileMutation,
  useSaveSpendingDataMutation,
} = userApi;

