import rootReducer, { RootState } from '../../../src/store/Reducers/rootReducer';
import { configureStore } from '@reduxjs/toolkit';
import { AnyAction } from 'redux';
import {
  clearSsoConfigs,
  setHasConfigs as setSsoHasConfigs,
  fetchSsoConfigs
} from '../../../src/store/Reducers/ssoConfigSlice';
import {
  clearSsoProviders,
  updateProviderEnable,
  fetchSsoProviders
} from '../../../src/store/Reducers/ssoProviderSlice';
import {
  setHasConfigs as setMfaHasConfigs
} from '../../../src/store/Reducers/mfaConfigSlice';
import {
  clearAuthenticationMethodMasters,
  updateMethodEnable,
  fetchAuthenticationMethodMasters
} from '../../../src/store/Reducers/authenticationMethodMasterSlice';
 
import { getTypedState } from '../../utils/testHelpers';

describe('rootReducer', () => {
  let store: ReturnType<typeof configureStore>;
 
  beforeEach(() => {
    store = configureStore({
      reducer: rootReducer
    });
  });
 
  describe('Basic Functionality', () => {
    it('should be a function', () => {
      expect(typeof rootReducer).toBe('function');
    });
 
    it('should handle undefined state and return initial state structure', () => {
      const mockAction = { type: 'TEST_ACTION' };
      const result = rootReducer(undefined, mockAction);
     
      expect(result).toHaveProperty('ssoConfig');
      expect(result).toHaveProperty('ssoProvider');
      expect(result).toHaveProperty('mfaConfig');
      expect(result).toHaveProperty('authenticationMethodMaster');
      expect(result.ssoConfig).toBeDefined();
      expect(result.ssoProvider).toBeDefined();
      expect(result.mfaConfig).toBeDefined();
      expect(result.authenticationMethodMaster).toBeDefined();
    });
 
    it('should have all four reducer keys in state', () => {
      const state = getTypedState<RootState>();
      const keys = Object.keys(state as Record<string, unknown>);

      expect(keys).toContain('ssoConfig');
      expect(keys).toContain('ssoProvider');
      expect(keys).toContain('mfaConfig');
      expect(keys).toContain('authenticationMethodMaster');
      expect(keys).toContain('notificationType');
      expect(keys).toContain('smtpProvider');
      expect(keys).toContain('channelProvider');
      expect(keys).toHaveLength(7);
    });
 
    it('should maintain state structure after unknown action', () => {
      const initialState = getTypedState<RootState>();
      store.dispatch({ type: 'UNKNOWN_ACTION' } as AnyAction);
      const newState = getTypedState<RootState>();

      expect(Object.keys(newState as Record<string, unknown>)).toEqual(Object.keys(initialState as Record<string, unknown>));
      expect(newState).toHaveProperty('ssoConfig');
      expect(newState).toHaveProperty('ssoProvider');
      expect(newState).toHaveProperty('mfaConfig');
      expect(newState).toHaveProperty('authenticationMethodMaster');
    });
 
    it('should export RootState type correctly', () => {
      const state: RootState = getTypedState<RootState>();
      expect(state).toBeDefined();
      expect(state).toHaveProperty('ssoConfig');
      expect(state).toHaveProperty('ssoProvider');
      expect(state).toHaveProperty('mfaConfig');
      expect(state).toHaveProperty('authenticationMethodMaster');
    });
  });
 
  describe('SSO Config Reducer Integration', () => {
    it('should handle clearSsoConfigs action', () => {
      const initialState = store.getState() as unknown as RootState;
      expect(initialState.ssoConfig).toBeDefined();
     
      store.dispatch(clearSsoConfigs());
      const newState = store.getState() as unknown as RootState;
     
      expect(newState.ssoConfig).toBeDefined();
      expect(newState.ssoConfig.configs).toEqual([]);
      expect(newState.ssoConfig.error).toBeNull();
      expect(newState.ssoConfig.loading).toBe(false);
    });
 
    it('should handle setHasConfigs action for SSO', () => {
      store.dispatch(setSsoHasConfigs(true));
      const state = store.getState() as unknown as RootState;
     
      expect(state.ssoConfig.hasConfigs).toBe(true);
     
      store.dispatch(setSsoHasConfigs(false));
      const updatedState = store.getState();
     
      expect(updatedState.ssoConfig.hasConfigs).toBe(false);
    });
 
    it('should handle fetchSsoConfigs.pending action', () => {
      const action = { type: fetchSsoConfigs.pending.type } as AnyAction;
      const result = rootReducer(undefined, action) as unknown as RootState;
     
      expect(result.ssoConfig.loading).toBe(true);
      expect(result.ssoConfig.error).toBeNull();
      expect(result.ssoConfig.initialFetchAttempted).toBe(true);
    });
 
    it('should handle fetchSsoConfigs.fulfilled action with empty array', () => {
      const action = {
        type: fetchSsoConfigs.fulfilled.type,
        payload: []
      } as AnyAction;
      const result = rootReducer(undefined, action) as unknown as RootState;
     
      expect(result.ssoConfig.loading).toBe(false);
      expect(result.ssoConfig.configs).toEqual([]);
      expect(result.ssoConfig.hasConfigs).toBe(false);
    });
 
    it('should handle fetchSsoConfigs.fulfilled action with configs', () => {
      const mockConfigs = [
        { id: '1', name: 'Config 1' },
        { id: '2', name: 'Config 2' }
      ];
      const action = {
        type: fetchSsoConfigs.fulfilled.type,
        payload: mockConfigs
      } as AnyAction;
      const result = rootReducer(undefined, action) as unknown as RootState;
     
      expect(result.ssoConfig.loading).toBe(false);
      expect(result.ssoConfig.configs).toEqual(mockConfigs);
      expect(result.ssoConfig.hasConfigs).toBe(true);
    });
 
    it('should handle fetchSsoConfigs.rejected action with error message', () => {
      const action = {
        type: fetchSsoConfigs.rejected.type,
        error: { message: 'Network error' }
      } as AnyAction;
      const result = rootReducer(undefined, action) as unknown as RootState;
     
      expect(result.ssoConfig.loading).toBe(false);
      expect(result.ssoConfig.error).toBe('Network error');
    });
 
    it('should handle fetchSsoConfigs.rejected action without error message', () => {
      const action = {
        type: fetchSsoConfigs.rejected.type,
        error: {}
      } as AnyAction;
      const result = rootReducer(undefined, action) as unknown as RootState;
     
      expect(result.ssoConfig.loading).toBe(false);
      expect(result.ssoConfig.error).toBe('Failed to fetch SSO configs');
    });
  });
 
  describe('SSO Provider Reducer Integration', () => {
    it('should handle clearSsoProviders action', () => {
      store.dispatch(clearSsoProviders());
      const state = store.getState();
     
      expect(state.ssoProvider).toBeDefined();
      expect(state.ssoProvider.providers).toEqual([]);
      expect(state.ssoProvider.error).toBeNull();
      expect(state.ssoProvider.loading).toBe(false);
      expect(state.ssoProvider.hasActiveProvider).toBe(false);
    });
 
    it('should handle updateProviderEnable action when provider exists', () => {
      // First set up state with providers
      const mockProviders = [
        { provider_id: '1', name: 'Provider 1', is_enable: false, is_active: true },
        { provider_id: '2', name: 'Provider 2', is_enable: true, is_active: false }
      ];
      store.dispatch({
        type: fetchSsoProviders.fulfilled.type,
        payload: mockProviders
      } as AnyAction);
     
      // Update provider enable
      store.dispatch(updateProviderEnable({ providerId: '1', isEnabled: true }));
      const state = store.getState();
     
      const provider = state.ssoProvider.providers.find(p => p.provider_id === '1');
      expect(provider).toBeDefined();
      expect(provider?.is_enable).toBe(true);
    });
 
    it('should handle updateProviderEnable action when provider does not exist', () => {
      const initialState = store.getState();
      store.dispatch(updateProviderEnable({ providerId: 'nonexistent', isEnabled: true }));
      const newState = store.getState();
     
      // Should not throw and state should remain unchanged
      expect(newState.ssoProvider).toBeDefined();
    });
 
    it('should handle fetchSsoProviders.pending action', () => {
      const action = { type: fetchSsoProviders.pending.type } as AnyAction;
      const result = rootReducer(undefined, action);
     
      expect(result.ssoProvider.loading).toBe(true);
      expect(result.ssoProvider.error).toBeNull();
      expect(result.ssoProvider.initialFetchAttempted).toBe(true);
    });
 
    it('should handle fetchSsoProviders.fulfilled action with no active providers', () => {
      const mockProviders = [
        { provider_id: '1', name: 'Provider 1', is_enable: false, is_active: false },
        { provider_id: '2', name: 'Provider 2', is_enable: true, is_active: false }
      ];
      const action = {
        type: fetchSsoProviders.fulfilled.type,
        payload: mockProviders
      } as AnyAction;
      const result = rootReducer(undefined, action);
     
      expect(result.ssoProvider.loading).toBe(false);
      expect(result.ssoProvider.providers).toEqual(mockProviders);
      expect(result.ssoProvider.hasActiveProvider).toBe(false);
    });
 
    it('should handle fetchSsoProviders.fulfilled action with active provider', () => {
      const mockProviders = [
        { provider_id: '1', name: 'Provider 1', is_enable: false, is_active: true },
        { provider_id: '2', name: 'Provider 2', is_enable: true, is_active: false }
      ];
      const action = {
        type: fetchSsoProviders.fulfilled.type,
        payload: mockProviders
      } as AnyAction;
      const result = rootReducer(undefined, action);
     
      expect(result.ssoProvider.loading).toBe(false);
      expect(result.ssoProvider.providers).toEqual(mockProviders);
      expect(result.ssoProvider.hasActiveProvider).toBe(true);
    });
 
    it('should handle fetchSsoProviders.rejected action with error message', () => {
      const action = {
        type: fetchSsoProviders.rejected.type,
        error: { message: 'Provider fetch error' }
      } as AnyAction;
      const result = rootReducer(undefined, action);
     
      expect(result.ssoProvider.loading).toBe(false);
      expect(result.ssoProvider.error).toBe('Provider fetch error');
    });
 
    it('should handle fetchSsoProviders.rejected action without error message', () => {
      const action = {
        type: fetchSsoProviders.rejected.type,
        error: {}
      } as AnyAction;
      const result = rootReducer(undefined, action);
     
      expect(result.ssoProvider.loading).toBe(false);
      expect(result.ssoProvider.error).toBe('Failed to fetch SSO providers');
    });
  });
 
  describe('MFA Config Reducer Integration', () => {
    it('should handle setHasConfigs action for MFA', () => {
      store.dispatch(setMfaHasConfigs(true));
      const state = store.getState();
     
      expect(state.mfaConfig.hasConfigs).toBe(true);
     
      store.dispatch(setMfaHasConfigs(false));
      const updatedState = store.getState();
     
      expect(updatedState.mfaConfig.hasConfigs).toBe(false);
    });
 
    it('should maintain MFA config state structure', () => {
      const state = store.getState();
     
      expect(state.mfaConfig).toBeDefined();
      expect(state.mfaConfig).toHaveProperty('hasConfigs');
      expect(typeof state.mfaConfig.hasConfigs).toBe('boolean');
    });
 
    it('should handle multiple setHasConfigs actions for MFA', () => {
      store.dispatch(setMfaHasConfigs(true));
      expect(store.getState().mfaConfig.hasConfigs).toBe(true);
     
      store.dispatch(setMfaHasConfigs(false));
      expect(store.getState().mfaConfig.hasConfigs).toBe(false);
     
      store.dispatch(setMfaHasConfigs(true));
      expect(store.getState().mfaConfig.hasConfigs).toBe(true);
    });
  });
 
  describe('Authentication Method Master Reducer Integration', () => {
    it('should handle clearAuthenticationMethodMasters action', () => {
      store.dispatch(clearAuthenticationMethodMasters());
      const state = store.getState();
     
      expect(state.authenticationMethodMaster).toBeDefined();
      expect(state.authenticationMethodMaster.methods).toEqual([]);
      expect(state.authenticationMethodMaster.error).toBeNull();
      expect(state.authenticationMethodMaster.loading).toBe(false);
      expect(state.authenticationMethodMaster.hasActiveMethod).toBe(false);
    });
 
    it('should handle updateMethodEnable action when method exists', () => {
      // First set up state with methods
      const mockMethods = [
        { id: '1', name: 'Method 1', is_enable: false, is_active: true },
        { id: '2', name: 'Method 2', is_enable: true, is_active: false }
      ];
      store.dispatch({
        type: fetchAuthenticationMethodMasters.fulfilled.type,
        payload: mockMethods
      } as AnyAction);
     
      // Update method enable
      store.dispatch(updateMethodEnable({ methodId: '1', isEnabled: true }));
      const state = store.getState();
     
      const method = state.authenticationMethodMaster.methods.find(m => m.id === '1');
      expect(method).toBeDefined();
      expect(method?.is_enable).toBe(true);
    });
 
    it('should handle updateMethodEnable action when method does not exist', () => {
      const initialState = store.getState();
      store.dispatch(updateMethodEnable({ methodId: 'nonexistent', isEnabled: true }));
      const newState = store.getState();
     
      // Should not throw and state should remain unchanged
      expect(newState.authenticationMethodMaster).toBeDefined();
    });
 
    it('should handle fetchAuthenticationMethodMasters.pending action', () => {
      const action = { type: fetchAuthenticationMethodMasters.pending.type } as AnyAction;
      const result = rootReducer(undefined, action);
     
      expect(result.authenticationMethodMaster.loading).toBe(true);
      expect(result.authenticationMethodMaster.error).toBeNull();
      expect(result.authenticationMethodMaster.initialFetchAttempted).toBe(true);
    });
 
    it('should handle fetchAuthenticationMethodMasters.fulfilled action with no active methods', () => {
      const mockMethods = [
        { id: '1', name: 'Method 1', is_enable: false, is_active: false },
        { id: '2', name: 'Method 2', is_enable: true, is_active: false }
      ];
      const action = {
        type: fetchAuthenticationMethodMasters.fulfilled.type,
        payload: mockMethods
      } as AnyAction;
      const result = rootReducer(undefined, action);
     
      expect(result.authenticationMethodMaster.loading).toBe(false);
      expect(result.authenticationMethodMaster.methods).toEqual(mockMethods);
      expect(result.authenticationMethodMaster.hasActiveMethod).toBe(false);
    });
 
    it('should handle fetchAuthenticationMethodMasters.fulfilled action with active method', () => {
      const mockMethods = [
        { id: '1', name: 'Method 1', is_enable: false, is_active: true },
        { id: '2', name: 'Method 2', is_enable: true, is_active: false }
      ];
      const action = {
        type: fetchAuthenticationMethodMasters.fulfilled.type,
        payload: mockMethods
      } as AnyAction;
      const result = rootReducer(undefined, action);
     
      expect(result.authenticationMethodMaster.loading).toBe(false);
      expect(result.authenticationMethodMaster.methods).toEqual(mockMethods);
      expect(result.authenticationMethodMaster.hasActiveMethod).toBe(true);
    });
 
    it('should handle fetchAuthenticationMethodMasters.rejected action with error message', () => {
      const action = {
        type: fetchAuthenticationMethodMasters.rejected.type,
        error: { message: 'Method fetch error' }
      } as AnyAction;
      const result = rootReducer(undefined, action);
     
      expect(result.authenticationMethodMaster.loading).toBe(false);
      expect(result.authenticationMethodMaster.error).toBe('Method fetch error');
    });
 
    it('should handle fetchAuthenticationMethodMasters.rejected action without error message', () => {
      const action = {
        type: fetchAuthenticationMethodMasters.rejected.type,
        error: {}
      } as AnyAction;
      const result = rootReducer(undefined, action);
     
      expect(result.authenticationMethodMaster.loading).toBe(false);
      expect(result.authenticationMethodMaster.error).toBe('Failed to fetch authentication method masters');
    });
  });
 
  describe('Edge Cases and Error Handling', () => {
    it('should throw error when action is null', () => {
      expect(() => {
        rootReducer(undefined, null as any);
      }).toThrow();
    });
 
    it('should throw error when action is undefined', () => {
      expect(() => {
        rootReducer(undefined, undefined as any);
      }).toThrow();
    });
 
    it('should handle action without type property', () => {
      expect(() => {
        rootReducer(undefined, {} as AnyAction);
      }).not.toThrow();
    });
 
    it('should handle action with empty type string', () => {
      const action = { type: '' } as AnyAction;
      const result = rootReducer(undefined, action);
     
      expect(result).toBeDefined();
      expect(result).toHaveProperty('ssoConfig');
      expect(result).toHaveProperty('ssoProvider');
      expect(result).toHaveProperty('mfaConfig');
      expect(result).toHaveProperty('authenticationMethodMaster');
    });
 
    it('should handle rapid successive dispatches', () => {
      const initialState = store.getState();
     
      for (let i = 0; i < 10; i++) {
        store.dispatch({ type: `ACTION_${i}` } as AnyAction);
      }
     
      const finalState = store.getState();
      expect(finalState).toBeDefined();
      expect(Object.keys(finalState)).toHaveLength(7);
    });
 
    it('should handle actions from multiple reducers in sequence', () => {
      store.dispatch(setSsoHasConfigs(true));
      store.dispatch(setMfaHasConfigs(true));
      store.dispatch(clearSsoProviders());
      store.dispatch(clearAuthenticationMethodMasters());
     
      const state = store.getState();
      expect(state.ssoConfig.hasConfigs).toBe(true);
      expect(state.mfaConfig.hasConfigs).toBe(true);
      expect(state.ssoProvider.providers).toEqual([]);
      expect(state.authenticationMethodMaster.methods).toEqual([]);
    });
 
    it('should maintain state immutability', () => {
      const initialState = store.getState();
      const initialStateCopy = { ...initialState };
     
      store.dispatch({ type: 'TEST_ACTION' } as AnyAction);
     
      // Original state object should not be mutated
      expect(initialState).toEqual(initialStateCopy);
    });
 
    it('should handle partial state updates correctly', () => {
      store.dispatch(setSsoHasConfigs(true));
      const state1 = store.getState();
     
      store.dispatch(setMfaHasConfigs(true));
      const state2 = store.getState();
     
      // SSO config should remain unchanged
      expect(state2.ssoConfig.hasConfigs).toBe(true);
      // MFA config should be updated
      expect(state2.mfaConfig.hasConfigs).toBe(true);
    });
 
    it('should handle state with all reducers having data', () => {
      // Set up state with data in all reducers
      store.dispatch(setSsoHasConfigs(true));
      store.dispatch(setMfaHasConfigs(true));
      store.dispatch({
        type: fetchSsoProviders.fulfilled.type,
        payload: [{ provider_id: '1', name: 'Provider', is_enable: true, is_active: true }]
      } as AnyAction);
      store.dispatch({
        type: fetchAuthenticationMethodMasters.fulfilled.type,
        payload: [{ id: '1', name: 'Method', is_enable: true, is_active: true }]
      } as AnyAction);
     
      const state = store.getState();
     
      expect(state.ssoConfig.hasConfigs).toBe(true);
      expect(state.mfaConfig.hasConfigs).toBe(true);
      expect(state.ssoProvider.providers.length).toBeGreaterThan(0);
      expect(state.authenticationMethodMaster.methods.length).toBeGreaterThan(0);
    });
 
    it('should handle actions that do not match any reducer', () => {
      const initialState = store.getState();
      store.dispatch({ type: 'COMPLETELY_UNKNOWN_ACTION_TYPE' } as AnyAction);
      const newState = store.getState();
     
      // State structure should remain intact
      expect(Object.keys(newState)).toEqual(Object.keys(initialState));
    });
 
    it('should handle actions with malformed payloads', () => {
      expect(() => {
        rootReducer(undefined, { type: 'TEST', payload: null } as AnyAction);
      }).not.toThrow();
     
      expect(() => {
        rootReducer(undefined, { type: 'TEST', payload: undefined } as AnyAction);
      }).not.toThrow();
    });
 
    it('should handle state transitions correctly', () => {
      // Start with initial state
      let state = rootReducer(undefined, { type: '@@INIT' } as AnyAction);
      expect(state.ssoConfig.hasConfigs).toBe(false);
     
      // Update SSO config
      state = rootReducer(state, setSsoHasConfigs(true));
      expect(state.ssoConfig.hasConfigs).toBe(true);
     
      // Update MFA config
      state = rootReducer(state, setMfaHasConfigs(true));
      expect(state.mfaConfig.hasConfigs).toBe(true);
      expect(state.ssoConfig.hasConfigs).toBe(true); // Should remain unchanged
    });
  });
 
  describe('Type Safety and Integration', () => {
    it('should work correctly with configureStore', () => {
      const testStore = configureStore({
        reducer: rootReducer
      });
     
      const state = testStore.getState();
      expect(state).toBeDefined();
      expect(state).toHaveProperty('ssoConfig');
      expect(state).toHaveProperty('ssoProvider');
      expect(state).toHaveProperty('mfaConfig');
      expect(state).toHaveProperty('authenticationMethodMaster');
    });
 
    it('should allow RootState to be used as type annotation', () => {
      const getState = (): RootState => {
        return store.getState();
      };
     
      const state: RootState = getState();
      expect(state).toBeDefined();
      expect(state.ssoConfig).toBeDefined();
      expect(state.ssoProvider).toBeDefined();
      expect(state.mfaConfig).toBeDefined();
      expect(state.authenticationMethodMaster).toBeDefined();
    });
 
    it('should maintain type safety across all reducer actions', () => {
      // This test ensures TypeScript types are correct
      const state: RootState = store.getState();
     
      // All properties should be accessible with correct types
      expect(typeof state.ssoConfig.hasConfigs).toBe('boolean');
      expect(typeof state.mfaConfig.hasConfigs).toBe('boolean');
      expect(Array.isArray(state.ssoProvider.providers)).toBe(true);
      expect(Array.isArray(state.authenticationMethodMaster.methods)).toBe(true);
    });
  });
});