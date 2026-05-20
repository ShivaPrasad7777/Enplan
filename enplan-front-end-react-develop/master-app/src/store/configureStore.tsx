import { configureStore } from "@reduxjs/toolkit";

export default configureStore({
  reducer: {},
});

export type AppDispatch = ReturnType<typeof configureStore>['dispatch'];
export type RootState = ReturnType<typeof configureStore>['getState'];

// Add proper typing for thunk actions
export type AppThunk<ReturnType = void> = (dispatch: AppDispatch, getState: () => RootState) => ReturnType;
