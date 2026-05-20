import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { fetchAuthenticationMethodMastersFromApi, AuthenticationMethodMasterModel } from '../../services/authenticationMethodMasterFetchService';

// Async thunk
export const fetchAuthenticationMethodMasters = createAsyncThunk<AuthenticationMethodMasterModel[]>(
  'authenticationMethodMaster/fetchAuthenticationMethodMasters',
  async () => {
    const methods = await fetchAuthenticationMethodMastersFromApi();
    return methods;
  }
);

// Authentication Method Master state interface
export interface AuthenticationMethodMasterState {
  methods: AuthenticationMethodMasterModel[];
  loading: boolean;
  error: string | null;
  hasActiveMethod: boolean;
  initialFetchAttempted: boolean;
}

// Initial state
const initialState: AuthenticationMethodMasterState = {
  methods: [],
  loading: false,
  error: null,
  hasActiveMethod: false,
  initialFetchAttempted: false,
};

// Authentication Method Master slice
const authenticationMethodMasterSlice = createSlice({
  name: 'authenticationMethodMaster',
  initialState,
  reducers: {
    clearAuthenticationMethodMasters(state) {
      state.methods = [];
      state.error = null;
      state.loading = false;
      state.hasActiveMethod = false;
    },
    updateMethodEnable(state, action: PayloadAction<{ methodId: string; isEnabled: boolean }>) {
      const method = state.methods.find(m => m.id === action.payload.methodId);
      if (method) {
        method.is_enable = action.payload.isEnabled;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAuthenticationMethodMasters.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.initialFetchAttempted = true;
      })
      .addCase(fetchAuthenticationMethodMasters.fulfilled, (state, action: PayloadAction<AuthenticationMethodMasterModel[]>) => {
        state.loading = false;
        state.methods = action.payload;
        // Check if any method has is_active = true
        state.hasActiveMethod = action.payload.some(method => method.is_active === true);
      })
      .addCase(fetchAuthenticationMethodMasters.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Failed to fetch authentication method masters';
      });
  },
});

export const { clearAuthenticationMethodMasters, updateMethodEnable } = authenticationMethodMasterSlice.actions;
export default authenticationMethodMasterSlice.reducer;

