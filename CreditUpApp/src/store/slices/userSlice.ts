import { createSlice, PayloadAction } from '@reduxjs/toolkit';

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
    },
    setEligibilityCompleted: (state, action: PayloadAction<boolean>) => {
      state.hasCompletedEligibility = action.payload;
    },
    setSpendingCompleted: (state, action: PayloadAction<boolean>) => {
      state.hasCompletedSpending = action.payload;
    },
    resetUserState: (state) => {
      state.profile = null;
      state.hasCompletedEligibility = false;
      state.hasCompletedSpending = false;
    },
  },
});

export const {
  setUserProfile,
  setEligibilityCompleted,
  setSpendingCompleted,
  resetUserState,
} = userSlice.actions;

export default userSlice.reducer;

