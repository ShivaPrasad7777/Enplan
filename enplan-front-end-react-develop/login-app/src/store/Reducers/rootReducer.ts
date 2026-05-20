import { combineReducers } from 'redux';

// Minimal reducers for login-app
import emailReducer from '../slices/emailSlice';

const placeholderReducer = (state = {}, action: any) => state;

const rootReducer = combineReducers({
  placeholder: placeholderReducer,
  email: emailReducer,
});

export type RootState = ReturnType<typeof rootReducer>;

export default rootReducer;
