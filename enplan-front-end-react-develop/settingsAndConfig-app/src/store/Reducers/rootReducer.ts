import { combineReducers } from '@reduxjs/toolkit';
import ssoConfigReducer from './ssoConfigSlice';
import mfaConfigReducer from './mfaConfigSlice';
import ssoProviderReducer from './ssoProviderSlice';
import authenticationMethodMasterReducer from './authenticationMethodMasterSlice';
import notificationTypeReducer from './notificationTypeSlice';
import smtpProviderReducer from './smtpProviderSlice';
import channelProviderReducer from './channelProviderSlice';

const rootReducer = combineReducers({
  ssoConfig: ssoConfigReducer,
  ssoProvider: ssoProviderReducer,
  mfaConfig: mfaConfigReducer,
  authenticationMethodMaster: authenticationMethodMasterReducer,
  notificationType: notificationTypeReducer,
  smtpProvider: smtpProviderReducer,
  channelProvider: channelProviderReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;



