import reducer, { clearSsoConfigs, setHasConfigs, fetchSsoConfigs, SsoConfigState } from '../../../src/store/Reducers/ssoConfigSlice';
import { AnyAction } from '@reduxjs/toolkit';

// Helper to get initial state
const initial: SsoConfigState = {
  configs: [],
  loading: false,
  error: null,
  hasConfigs: false,
  initialFetchAttempted: false,
};

describe('ssoConfigSlice reducer', () => {
  it('should return the initial state when passed an unknown action', () => {
    const state = reducer(undefined, { type: 'unknown' } as AnyAction);
    expect(state).toEqual(initial);
  });

  it('should handle clearSsoConfigs', () => {
    const prev: SsoConfigState = { ...initial, configs: [{ config_id: '1' } as any], error: 'err', loading: true };
    const state = reducer(prev, clearSsoConfigs());
    expect(state.configs).toEqual([]);
    expect(state.error).toBeNull();
    expect(state.loading).toBe(false);
  });

  it('should handle setHasConfigs true/false', () => {
    const s1 = reducer(initial, setHasConfigs(true));
    expect(s1.hasConfigs).toBe(true);
    const s2 = reducer(s1, setHasConfigs(false));
    expect(s2.hasConfigs).toBe(false);
  });

  it('should handle fetchSsoConfigs.pending', () => {
    const action = { type: fetchSsoConfigs.pending.type } as AnyAction;
    const state = reducer(initial, action);
    expect(state.loading).toBe(true);
    expect(state.error).toBeNull();
    expect(state.initialFetchAttempted).toBe(true);
  });

  it('should handle fetchSsoConfigs.fulfilled with empty array', () => {
    const payload: any[] = [];
    const action = { type: fetchSsoConfigs.fulfilled.type, payload } as AnyAction;
    const state = reducer({ ...initial, loading: true }, action);
    expect(state.loading).toBe(false);
    expect(state.configs).toEqual([]);
    expect(state.hasConfigs).toBe(false);
  });

  it('should handle fetchSsoConfigs.fulfilled with non-empty array', () => {
    const payload = [{ config_id: 'a' }, { config_id: 'b' }];
    const action = { type: fetchSsoConfigs.fulfilled.type, payload } as AnyAction;
    const state = reducer({ ...initial, loading: true }, action);
    expect(state.loading).toBe(false);
    expect(state.configs).toEqual(payload);
    expect(state.hasConfigs).toBe(true);
  });

  it('should handle fetchSsoConfigs.rejected with message', () => {
    const action = { type: fetchSsoConfigs.rejected.type, error: { message: 'boom' } } as any;
    const state = reducer({ ...initial, loading: true }, action);
    expect(state.loading).toBe(false);
    expect(state.error).toBe('boom');
  });

  it('should handle fetchSsoConfigs.rejected without message', () => {
    const action = { type: fetchSsoConfigs.rejected.type, error: {} } as any;
    const state = reducer({ ...initial, loading: true }, action);
    expect(state.loading).toBe(false);
    expect(state.error).toBe('Failed to fetch SSO configs');
  });

  it('should not mutate previous state object (immutability check)', () => {
    const prev: any = { ...initial };
    const action = { type: fetchSsoConfigs.pending.type } as AnyAction;
    const next = reducer(prev, action);
    // previous should remain unchanged
    expect(prev.loading).toBe(false);
    expect(next.loading).toBe(true);
  });

  it('should accept unknown payload shapes without throwing', () => {
    const action = { type: fetchSsoConfigs.fulfilled.type, payload: [{ unexpected: 'x' }] } as AnyAction;
    const state = reducer({ ...initial, loading: true }, action);
    expect(state.loading).toBe(false);
    expect(state.configs).toEqual([{ unexpected: 'x' }]);
  });
});
