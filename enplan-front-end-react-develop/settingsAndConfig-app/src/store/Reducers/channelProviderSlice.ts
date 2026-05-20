import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';

export interface ChannelConfigModel {
  id: string;
  provider: string;
  workspace_name?: string;
  webhook_url?: string;
  oauth_token?: string;
  channel_id?: string;
  tenant_id?: string;
  client_id?: string;
  client_secret?: string;
  is_active?: boolean;
  is_enable?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ChannelProviderState {
  providers: ChannelConfigModel[];
  loading: boolean;
  error: string | null;
  hasActiveProvider: boolean;
  initialFetchAttempted: boolean;
}

const initialState: ChannelProviderState = {
  providers: [],
  loading: false,
  error: null,
  hasActiveProvider: false,
  initialFetchAttempted: false,
};

import { fetchChannelConfigsFromApi } from '../../services/channelConfigFetchService';

export const fetchChannelProviders = createAsyncThunk<ChannelConfigModel[]>(
  'channelProvider/fetchChannelProviders',
  async () => {
    try {
      const configs = await fetchChannelConfigsFromApi();
      return configs as ChannelConfigModel[];
    } catch (error) {
      console.error('fetchChannelProviders thunk failed:', error);
      return [] as ChannelConfigModel[];
    }
  }
);

const slice = createSlice({
  name: 'channelProvider',
  initialState,
  reducers: {
    clearChannelProviders(state) {
      state.providers = [];
      state.error = null;
      state.loading = false;
      state.hasActiveProvider = false;
      state.initialFetchAttempted = true;
    },
    updateProviderEnable(state, action: PayloadAction<{ providerId: string; isEnabled: boolean }>) {
      const p = state.providers.find(x => x.id === action.payload.providerId);
      if (p) {
        p.is_enable = action.payload.isEnabled;
        p.is_active = action.payload.isEnabled;
      }
      // Keep hasActiveProvider in sync for immediate UI updates
      state.hasActiveProvider = state.providers.some(pr => pr.is_active === true);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchChannelProviders.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.initialFetchAttempted = true;
      })
      .addCase(fetchChannelProviders.fulfilled, (state, action: PayloadAction<ChannelConfigModel[]>) => {
        state.loading = false;
        state.providers = action.payload;
        state.hasActiveProvider = action.payload.some(p => p.is_active === true);
      })
      .addCase(fetchChannelProviders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error?.message ?? 'Failed to fetch channel providers';
      });
  }
});

export const { clearChannelProviders, updateProviderEnable } = slice.actions;
export default slice.reducer;
