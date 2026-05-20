import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { fetchSsoProvidersFromApi, SsoProviderModel } from '../../services/ssoProviderFetchService';

// Async thunk to load SSO providers
export const fetchSsoProviders = createAsyncThunk<SsoProviderModel[]>(
  'ssoProvider/fetchSsoProviders',
  async () => {
    const providers = await fetchSsoProvidersFromApi();
    return providers;
  }
);

// SSO Provider state interface
export interface SsoProviderState {
  providers: SsoProviderModel[];
  loading: boolean;
  error: string | null;
  hasActiveProvider: boolean;
  initialFetchAttempted: boolean;
}

// Initial state
const initialState: SsoProviderState = {
  providers: [],
  loading: false,
  error: null,
  hasActiveProvider: false,
  initialFetchAttempted: false,
};

// SSO Provider slice
const ssoProviderSlice = createSlice({
  name: 'ssoProvider',
  initialState,
  reducers: {
    clearSsoProviders(state) {
      state.providers = [];
      state.error = null;
      state.loading = false;
      state.hasActiveProvider = false;
    },
    updateProviderEnable(state, action: PayloadAction<{ providerId: string; isEnabled: boolean }>) {
      const provider = state.providers.find(p => String((p as any).provider_id ?? (p as any).id) === action.payload.providerId);
      if (provider) {
        provider.is_enable = action.payload.isEnabled;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSsoProviders.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.initialFetchAttempted = true;
      })
      .addCase(fetchSsoProviders.fulfilled, (state, action: PayloadAction<SsoProviderModel[]>) => {
        state.loading = false;
        state.providers = action.payload;
        // Check if any provider has is_active = true
        state.hasActiveProvider = action.payload.some(provider => provider.is_active === true);
      })
      .addCase(fetchSsoProviders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error?.message ?? 'Failed to fetch SSO providers';
      });
  },
});

export const { clearSsoProviders, updateProviderEnable } = ssoProviderSlice.actions;
export default ssoProviderSlice.reducer;

