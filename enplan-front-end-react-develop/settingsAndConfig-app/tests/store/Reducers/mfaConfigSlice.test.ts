import reducer, {
  setHasConfigs,
  MfaConfigState,
} from '../../../src/store/Reducers/mfaConfigSlice';

describe('mfaConfigSlice reducer and actions', () => {
  test('returns the initial state when given undefined state', () => {
    const next = reducer(undefined, { type: 'unknown' } as any) as MfaConfigState;
    expect(next).toEqual({ hasConfigs: false });
  });

  test('setHasConfigs action sets hasConfigs to true', () => {
    const action = setHasConfigs(true);
    const next = reducer(undefined, action) as MfaConfigState;
    expect(next.hasConfigs).toBe(true);
    expect(action.type).toMatch(/setHasConfigs$/);
  });

  test('setHasConfigs action toggles from true to false', () => {
    const prev: MfaConfigState = { hasConfigs: true };
    const next = reducer(prev, setHasConfigs(false)) as MfaConfigState;
    expect(next.hasConfigs).toBe(false);
  });

  test('unknown action returns the same state reference (no change)', () => {
    const prev: MfaConfigState = { hasConfigs: false };
    const next = reducer(prev, { type: 'some/other' } as any) as MfaConfigState;
    expect(next).toBe(prev);
  });

  test('does not mutate previous state when applying setHasConfigs', () => {
    const prev: MfaConfigState = { hasConfigs: false };
    const copy = { ...prev };
    const next = reducer(prev, setHasConfigs(true)) as MfaConfigState;
    expect(prev).toEqual(copy); // prev remains unchanged
    expect(next).not.toBe(prev);
    expect(next.hasConfigs).toBe(true);
  });

  test('handles unexpected payloads (non-boolean) gracefully', () => {
    // Force a payload that is not a boolean (runtime misuse)
    const action = { type: setHasConfigs.type, payload: null } as any;
    const next = reducer(undefined, action) as any;
    // The reducer will assign whatever payload is provided at runtime
    expect(next.hasConfigs).toBeNull();
  });

  test('exports are the expected shapes', () => {
    expect(typeof reducer).toBe('function');
    expect(typeof setHasConfigs).toBe('function');
    // action creator produces an object with type and payload when called
    const act = setHasConfigs(false);
    expect(typeof act.type).toBe('string');
    expect(act.payload).toBe(false);
  });
});
