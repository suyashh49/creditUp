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
  google_id: string;
  email: string;
  full_name: string;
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
    googleAuth: builder.mutation<AuthResponse, GoogleAuthRequest>({
      query: (data) => ({
        url: '/auth/google',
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
} = authApi;

