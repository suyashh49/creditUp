import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface UserProfile {
  monthly_salary?: number;
  employment_type?: string;
  credit_score?: number;
  age?: number;
  spending_data?: any;
  is_eligible?: boolean;
  eligibility_checked_at?: string;
}

interface UserState {
  profile: UserProfile | null;
  hasCompletedEligibility: boolean;
  hasCompletedSpending: boolean;
}

const initialState: UserState = {
  profile: null,
  hasCompletedEligibility: false,
  hasCompletedSpending: false,
};

const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    setUserProfile: (state, action: PayloadAction<UserProfile>) => {
      state.profile = action.payload;
      // Persist user profile
      AsyncStorage.setItem('userProfile', JSON.stringify(action.payload));
    },
    setEligibilityCompleted: (state, action: PayloadAction<boolean>) => {
      state.hasCompletedEligibility = action.payload;
      // Persist eligibility completion status
      AsyncStorage.setItem('hasCompletedEligibility', JSON.stringify(action.payload));
    },
    setSpendingCompleted: (state, action: PayloadAction<boolean>) => {
      state.hasCompletedSpending = action.payload;
      // Persist spending completion status
      AsyncStorage.setItem('hasCompletedSpending', JSON.stringify(action.payload));
    },
    setUserState: (state, action: PayloadAction<Partial<UserState>>) => {
      // Action to restore entire user state from storage
      if (action.payload.profile !== undefined) {
        state.profile = action.payload.profile;
      }
      if (action.payload.hasCompletedEligibility !== undefined) {
        state.hasCompletedEligibility = action.payload.hasCompletedEligibility;
      }
      if (action.payload.hasCompletedSpending !== undefined) {
        state.hasCompletedSpending = action.payload.hasCompletedSpending;
      }
    },
    resetUserState: (state) => {
      state.profile = null;
      state.hasCompletedEligibility = false;
      state.hasCompletedSpending = false;
      // Clear persisted data
      AsyncStorage.removeItem('userProfile');
      AsyncStorage.removeItem('hasCompletedEligibility');
      AsyncStorage.removeItem('hasCompletedSpending');
    },
  },
});

export const {
  setUserProfile,
  setEligibilityCompleted,
  setSpendingCompleted,
  setUserState,
  resetUserState,
} = userSlice.actions;

export default userSlice.reducer;

