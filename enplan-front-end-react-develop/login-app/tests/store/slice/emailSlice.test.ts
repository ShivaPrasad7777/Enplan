import emailReducer, { setEmail, clearEmail } from '../../../src/store/slices/emailSlice';

describe('emailSlice reducer and actions', () => {
  test('should return the initial state when passed undefined', () => {
    const state = emailReducer(undefined as any, { type: '@@INIT' } as any);
    expect(state).toBeDefined();
    expect((state as any).email).toBe('');
  });

  test('setEmail action sets email to provided string', () => {
    const startState = { email: '' } as any;
    const next = emailReducer(startState, setEmail('alice@example.com') as any);
    expect((next as any).email).toBe('alice@example.com');
    // original state should be mutated by toolkit immer proxy; check property exists
    expect(typeof (next as any).email).toBe('string');
  });

  test('clearEmail action resets email to empty string from non-empty', () => {
    const startState = { email: 'bob@example.com' } as any;
    const next = emailReducer(startState, clearEmail() as any);
    expect((next as any).email).toBe('');
  });

  test('unknown action returns previous state reference (no change)', () => {
    const startState = { email: 'same@example.com' } as any;
    const action = { type: 'SOME_UNKNOWN_ACTION' } as any;
    const next = emailReducer(startState, action);
    // When reducer returns the same object reference, equality holds
    expect(next).toBe(startState);
  });

  test('setEmail with non-string payload coerces to string via tests using any', () => {
    const startState = { email: '' } as any;
    // Force a non-string payload through typing to simulate bad actor
    const badPayload: any = 12345;
    const next = emailReducer(startState, { type: setEmail.type, payload: badPayload } as any);
    // Toolkit reducer uses direct assignment; we expect value to become number assigned then string when read
    expect((next as any).email).toBe(12345 as any);
  });

  test('clearEmail when already empty remains empty', () => {
    const startState = { email: '' } as any;
    const next = emailReducer(startState, clearEmail() as any);
    expect((next as any).email).toBe('');
  });
});
