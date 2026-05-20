import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { fetchNotificationTypesFromApi, NotificationTypeModel } from '../../services/notificationTypeFetchService';

// Async thunk
export const fetchNotificationTypes = createAsyncThunk<NotificationTypeModel[]>(
  'notificationType/fetchNotificationTypes',
  async () => {
    const types = await fetchNotificationTypesFromApi();
    return types;
  }
);

// Notification Type state interface
export interface NotificationTypeState {
  types: NotificationTypeModel[];
  loading: boolean;
  error: string | null;
  hasActiveType: boolean;
  initialFetchAttempted: boolean;
}

// Initial state
const initialState: NotificationTypeState = {
  types: [],
  loading: false,
  error: null,
  hasActiveType: false,
  initialFetchAttempted: false,
};

// Notification Type slice
const notificationTypeSlice = createSlice({
  name: 'notificationType',
  initialState,
  reducers: {
    clearNotificationTypes(state) {
      state.types = [];
      state.error = null;
      state.loading = false;
      state.hasActiveType = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotificationTypes.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.initialFetchAttempted = true;
      })
      .addCase(fetchNotificationTypes.fulfilled, (state, action: PayloadAction<NotificationTypeModel[]>) => {
        state.loading = false;
        state.types = action.payload;
        // Check if any type has is_active = true
        state.hasActiveType = action.payload.some(type => type.is_active === true);
      })
      .addCase(fetchNotificationTypes.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Failed to fetch notification types';
      });
  },
});

export const { clearNotificationTypes } = notificationTypeSlice.actions;
export default notificationTypeSlice.reducer;

