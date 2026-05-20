import rootReducer, { RootState } from '../../../src/store/Reducers/rootReducer';
import { setEmail, clearEmail } from '../../../src/store/slices/emailSlice';

describe('rootReducer combine behavior', () => {
  test('should have placeholder and email keys in initial state', () => {
    const state = rootReducer(undefined as any, { type: '@@INIT' } as any) as RootState;
    expect(state).toBeDefined();
    expect(state.placeholder).toEqual({});
    expect(state.email).toBeDefined();
    // email slice initial state has email: ''
    expect((state.email as any).email).toBe('');
  });

  test('placeholder reducer should remain unchanged for unknown actions', () => {
    const prev = { some: 'value' };
    const action = { type: 'SOME_RANDOM_ACTION' } as any;
    // call placeholder by sending through rootReducer but maintaining placeholder shape
    const state = rootReducer({ placeholder: prev, email: { email: 'x' } } as any, action) as RootState;
    expect(state.placeholder).toBe(prev);
  });

  test('email reducer responds to setEmail and clearEmail actions', () => {
    let state = rootReducer(undefined as any, setEmail('test@example.com') as any) as RootState;
    expect((state.email as any).email).toBe('test@example.com');

    state = rootReducer(state as any, clearEmail() as any) as RootState;
    expect((state.email as any).email).toBe('');
  });

  test('unknown action keeps email state unchanged', () => {
    const initial = rootReducer(undefined as any, { type: '@@INIT' } as any) as RootState;
    const next = rootReducer(initial as any, { type: 'UNKNOWN' } as any) as RootState;
    expect(next.email).toBe(initial.email);
  });
});
