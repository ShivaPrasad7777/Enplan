import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { fetchSsoConfigsFromApi, SsoConfigModel } from '../../services/ssoConfigFetchService';

// Async thunk
export const fetchSsoConfigs = createAsyncThunk<SsoConfigModel[]>(
  'ssoConfig/fetchSsoConfigs',
  async () => {
    const configs = await fetchSsoConfigsFromApi();
    return configs;
  }
);

// SSO Config state interface
export interface SsoConfigState {
  configs: SsoConfigModel[];
  loading: boolean;
  error: string | null;
  hasConfigs: boolean;
  initialFetchAttempted: boolean;
}

// Initial state
const initialState: SsoConfigState = {
  configs: [],
  loading: false,
  error: null,
  hasConfigs: false,
  initialFetchAttempted: false,
};

// SSO Config slice
const ssoConfigSlice = createSlice({
  name: 'ssoConfig',
  initialState,
  reducers: {
    clearSsoConfigs(state) {
      state.configs = [];
      state.error = null;
      state.loading = false;
    },
    setHasConfigs(state, action: PayloadAction<boolean>) {
      state.hasConfigs = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSsoConfigs.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.initialFetchAttempted = true;
      })
      .addCase(fetchSsoConfigs.fulfilled, (state, action: PayloadAction<SsoConfigModel[]>) => {
        state.loading = false;
        state.configs = action.payload;
        state.hasConfigs = action.payload.length > 0;
      })
      .addCase(fetchSsoConfigs.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Failed to fetch SSO configs';
      });
  },
});

export const { clearSsoConfigs, setHasConfigs } = ssoConfigSlice.actions;
export default ssoConfigSlice.reducer;

