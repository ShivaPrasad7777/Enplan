import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { fetchSmtpConfigsFromApi } from '../../services/smtpConfigFetchService';
import { SmtpConfigModel } from '../../types/smtp';

// Async thunk
export const fetchSmtpProviders = createAsyncThunk<SmtpConfigModel[]>(
  'smtpProvider/fetchSmtpProviders',
  async () => {
    const providers = await fetchSmtpConfigsFromApi();
    return providers;
  }
);

// SMTP Provider state interface
export interface SmtpProviderState {
  providers: SmtpConfigModel[];
  loading: boolean;
  error: string | null;
  hasActiveProvider: boolean;
  initialFetchAttempted: boolean;
}

// Initial state
const initialState: SmtpProviderState = {
  providers: [],
  loading: false,
  error: null,
  hasActiveProvider: false,
  initialFetchAttempted: false,
};

// SMTP Provider slice
const smtpProviderSlice = createSlice({
  name: 'smtpProvider',
  initialState,
  reducers: {
    clearSmtpProviders(state) {
      state.providers = [];
      state.error = null;
      state.loading = false;
      state.hasActiveProvider = false;
    },
    updateProviderEnable(state, action: PayloadAction<{ providerId: string; isEnabled: boolean }>) {
      const provider = state.providers.find(p => p.id === action.payload.providerId);
      if (provider) {
        provider.is_enable = action.payload.isEnabled;
        // Keep is_active in sync with optimistic update so UI and backend stay consistent
        provider.is_active = action.payload.isEnabled;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSmtpProviders.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.initialFetchAttempted = true;
      })
      .addCase(fetchSmtpProviders.fulfilled, (state, action: PayloadAction<SmtpConfigModel[]>) => {
        state.loading = false;
        state.providers = action.payload;
        // Check if any provider has is_active = true
        state.hasActiveProvider = action.payload.some(provider => provider.is_active === true);
      })
      .addCase(fetchSmtpProviders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Failed to fetch SMTP providers';
      });
  },
});

export const { clearSmtpProviders, updateProviderEnable } = smtpProviderSlice.actions;
export default smtpProviderSlice.reducer;

