import { configureStore } from "@reduxjs/toolkit";
import rootReducer from "./Reducers/rootReducer";

export default configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {

      },
    }),
});

export type AppDispatch = ReturnType<typeof configureStore>['dispatch'];
export type RootState = ReturnType<typeof rootReducer>;

// Add proper typing for thunk actions
export type AppThunk<ReturnType = void> = (dispatch: AppDispatch, getState: () => RootState) => ReturnType;
