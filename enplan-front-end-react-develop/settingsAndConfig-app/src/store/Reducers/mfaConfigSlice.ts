import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// MFA Config state interface
export interface MfaConfigState {
  hasConfigs: boolean;
}

// Initial state
const initialState: MfaConfigState = {
  hasConfigs: false,
};

// MFA Config slice
const mfaConfigSlice = createSlice({
  name: 'mfaConfig',
  initialState,
  reducers: {
    setHasConfigs(state, action: PayloadAction<boolean>) {
      state.hasConfigs = action.payload;
    },
  },
});

export const { setHasConfigs } = mfaConfigSlice.actions;
export default mfaConfigSlice.reducer;

