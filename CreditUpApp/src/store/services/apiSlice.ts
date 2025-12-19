import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';
import { RootState } from '../index';

// Replace with your actual API URL
// Android emulator uses 10.0.2.2 to reach host machine's localhost
const API_BASE_URL = __DEV__ 
  ? 'http://10.0.2.2:5001/api'  // Android emulator
  : 'http://localhost:5001/api'; // iOS simulator / web

export const apiSlice = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: API_BASE_URL,
    prepareHeaders: (headers, { getState }) => {
      const token = (getState() as RootState).auth.token;
      if (token) {
        headers.set('authorization', `Bearer ${token}`);
      }
      return headers;
    },
  }),
  tagTypes: ['User', 'Profile', 'Cards', 'Recommendations'],
  endpoints: () => ({}),
});

