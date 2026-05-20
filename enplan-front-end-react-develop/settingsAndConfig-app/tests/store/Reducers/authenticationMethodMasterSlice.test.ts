import reducer, { clearAuthenticationMethodMasters, updateMethodEnable, fetchAuthenticationMethodMasters, AuthenticationMethodMasterState } from '../../../src/store/Reducers/authenticationMethodMasterSlice';
import * as serviceModule from '../../../src/services/authenticationMethodMasterFetchService';
import { AuthenticationMethodMasterModel } from '../../../src/services/authenticationMethodMasterFetchService';
import { AnyAction } from 'redux';

describe('authenticationMethodMasterSlice reducer', () => {
  const initialState: AuthenticationMethodMasterState = {
    methods: [],
    loading: false,
    error: null,
    hasActiveMethod: false,
    initialFetchAttempted: false,
  };

  it('should return the initial state when called with undefined state', () => {
    // @ts-ignore
    const result = reducer(undefined, { type: 'unknown' } as AnyAction);
    expect(result).toEqual(initialState);
  });

  it('should handle clearAuthenticationMethodMasters action', () => {
    const populatedState: AuthenticationMethodMasterState = {
      methods: [{ id: '1', name: 'm', is_active: true, is_enable: true } as AuthenticationMethodMasterModel],
      loading: true,
      error: 'err',
      hasActiveMethod: true,
      initialFetchAttempted: true,
    };

    const result = reducer(populatedState, clearAuthenticationMethodMasters());
    expect(result.methods).toEqual([]);
    expect(result.loading).toBe(false);
    expect(result.error).toBeNull();
    expect(result.hasActiveMethod).toBe(false);
  });

  it('should update method enable flag when method exists', () => {
    const state: AuthenticationMethodMasterState = {
      methods: [
        { id: 'a', name: 'one', is_active: false, is_enable: false } as AuthenticationMethodMasterModel,
        { id: 'b', name: 'two', is_active: true, is_enable: true } as AuthenticationMethodMasterModel,
      ],
      loading: false,
      error: null,
      hasActiveMethod: true,
      initialFetchAttempted: false,
    };

    const result = reducer(state, updateMethodEnable({ methodId: 'a', isEnabled: true }));
    const updated = result.methods.find(m => m.id === 'a');
    expect(updated).toBeDefined();
    expect(updated!.is_enable).toBe(true);

    // ensure other method unchanged
    const other = result.methods.find(m => m.id === 'b');
    expect(other!.is_enable).toBe(true);
  });

  it('should not throw when updateMethodEnable targets missing method', () => {
    const state: AuthenticationMethodMasterState = { ...initialState, methods: [{ id: 'x', name: 'x', is_active: false, is_enable: false } as AuthenticationMethodMasterModel] };
    expect(() => reducer(state, updateMethodEnable({ methodId: 'nope', isEnabled: true }))).not.toThrow();
    // state should be unchanged for existing
    expect(state.methods[0].is_enable).toBe(false);
  });

  it('should handle fetchAuthenticationMethodMasters.pending', () => {
    const action = { type: fetchAuthenticationMethodMasters.pending.type } as AnyAction;
    const result = reducer(initialState, action);
    expect(result.loading).toBe(true);
    expect(result.error).toBeNull();
    expect(result.initialFetchAttempted).toBe(true);
  });

  it('should handle fetchAuthenticationMethodMasters.fulfilled with no active methods', () => {
    const methods: AuthenticationMethodMasterModel[] = [
      { id: '1', name: 'one', is_active: false, is_enable: false },
      { id: '2', name: 'two', is_active: false, is_enable: true },
    ];
    const action = { type: fetchAuthenticationMethodMasters.fulfilled.type, payload: methods } as AnyAction;
    const result = reducer({ ...initialState, loading: true }, action);
    expect(result.loading).toBe(false);
    expect(result.methods).toEqual(methods);
    expect(result.hasActiveMethod).toBe(false);
  });

  it('should handle fetchAuthenticationMethodMasters.fulfilled with an active method', () => {
    const methods: AuthenticationMethodMasterModel[] = [
      { id: '1', name: 'one', is_active: true, is_enable: false },
      { id: '2', name: 'two', is_active: false, is_enable: true },
    ];
    const action = { type: fetchAuthenticationMethodMasters.fulfilled.type, payload: methods } as AnyAction;
    const result = reducer({ ...initialState, loading: true }, action);
    expect(result.loading).toBe(false);
    expect(result.methods).toEqual(methods);
    expect(result.hasActiveMethod).toBe(true);
  });

  it('should handle fetchAuthenticationMethodMasters.rejected and set custom error when message exists', () => {
    const action = { type: fetchAuthenticationMethodMasters.rejected.type, error: { message: 'Network error' } } as AnyAction;
    const result = reducer({ ...initialState, loading: true }, action);
    expect(result.loading).toBe(false);
    expect(result.error).toBe('Network error');
  });

  it('should handle fetchAuthenticationMethodMasters.rejected and set default error when message missing', () => {
    const action = { type: fetchAuthenticationMethodMasters.rejected.type, error: {} } as AnyAction;
    const result = reducer({ ...initialState, loading: true }, action);
    expect(result.loading).toBe(false);
    expect(result.error).toBe('Failed to fetch authentication method masters');
  });

  it('should execute the thunk payload creator and return methods when service resolves', async () => {
    const mockMethods: AuthenticationMethodMasterModel[] = [
      { id: 'p1', name: 'pm', is_active: false, is_enable: true },
    ];
    const spy = jest.spyOn(serviceModule, 'fetchAuthenticationMethodMastersFromApi').mockResolvedValue(mockMethods as any);

    const dispatch = jest.fn();
    const getState = jest.fn();

    const thunk = fetchAuthenticationMethodMasters();
    const result = await (thunk as any)(dispatch, getState, undefined);

    // RTK returns an action-like result with payload and type
    expect(result.payload).toEqual(mockMethods);
    expect(result.type).toContain('fulfilled');
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  it('should cause the thunk to reject when the service throws', async () => {
    const spy = jest.spyOn(serviceModule, 'fetchAuthenticationMethodMastersFromApi').mockImplementation(() => { throw new Error('boom'); });

    const dispatch = jest.fn();
    const getState = jest.fn();

    const thunk = fetchAuthenticationMethodMasters();
    const result = await (thunk as any)(dispatch, getState, undefined);

    // RTK returns a rejected action object with error populated
    expect(result.type).toContain('rejected');
    expect(result.error).toBeDefined();
    expect(result.error.message).toContain('boom');
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });
});
