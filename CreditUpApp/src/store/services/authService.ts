import { apiSlice } from './apiSlice';

export interface RegisterRequest {
  full_name: string;
  email: string;
  password: string;
  mobile_number?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface OTPRequest {
  mobile_number: string;
}

export interface VerifyOTPRequest {
  mobile_number: string;
  otp: string;
  full_name?: string;
  email?: string;
}

export interface GoogleAuthRequest {
  id_token: string;
}

export interface CompleteGoogleProfileRequest {
  google_id: string;
  email: string;
  full_name: string;
  mobile_number: string;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  data: {
    user: {
      id: number;
      full_name: string;
      email: string;
      mobile_number?: string;
      is_mobile_verified?: boolean;
    };
    profile?: {
      monthly_salary?: number;
      employment_type?: string;
      credit_score?: number;
      age?: number;
      is_eligible?: boolean;
      spending_data?: any;
    };
    onboarding?: {
      hasCompletedEligibility: boolean;
      hasCompletedSpending: boolean;
    };
    token: string;
  };
}

export interface GoogleAuthResponse {
  success: boolean;
  message: string;
  data: {
    isNewUser: boolean;
    // When isNewUser is false (existing user)
    user?: {
      id: number;
      full_name: string;
      email: string;
      mobile_number?: string;
      is_mobile_verified?: boolean;
    };
    profile?: {
      monthly_salary?: number;
      employment_type?: string;
      credit_score?: number;
      age?: number;
      is_eligible?: boolean;
      spending_data?: any;
    };
    onboarding?: {
      hasCompletedEligibility: boolean;
      hasCompletedSpending: boolean;
    };
    token?: string;
    // When isNewUser is true (new user)
    google_data?: {
      google_id: string;
      email: string;
      full_name: string;
      profile_picture: string;
    };
  };
}

export const authApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    register: builder.mutation<AuthResponse, RegisterRequest>({
      query: (credentials) => ({
        url: '/auth/register',
        method: 'POST',
        body: credentials,
      }),
    }),
    login: builder.mutation<AuthResponse, LoginRequest>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
    }),
    sendOTP: builder.mutation<any, OTPRequest>({
      query: (data) => ({
        url: '/auth/send-otp',
        method: 'POST',
        body: data,
      }),
    }),
    verifyOTP: builder.mutation<AuthResponse, VerifyOTPRequest>({
      query: (data) => ({
        url: '/auth/verify-otp',
        method: 'POST',
        body: data,
      }),
    }),
    googleAuth: builder.mutation<GoogleAuthResponse, GoogleAuthRequest>({
      query: (data) => ({
        url: '/auth/google',
        method: 'POST',
        body: data,
      }),
    }),
    completeGoogleProfile: builder.mutation<AuthResponse, CompleteGoogleProfileRequest>({
      query: (data) => ({
        url: '/auth/google/complete-profile',
        method: 'POST',
        body: data,
      }),
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useSendOTPMutation,
  useVerifyOTPMutation,
  useGoogleAuthMutation,
  useCompleteGoogleProfileMutation,
} = authApi;
