import reducer, {
  clearSsoProviders,
  updateProviderEnable,
  fetchSsoProviders,
  SsoProviderState,
} from '../../../src/store/Reducers/ssoProviderSlice';

describe('ssoProviderSlice reducer', () => {
  const makeProvider = (id: string, isActive = false, isEnable = false) => ({
    provider_id: id,
    name: `name-${id}`,
    description: '',
    is_active: isActive,
    is_enable: isEnable,
    created_at: '',
    updated_at: '',
  });

  it('returns the initial state when passed undefined', () => {
    const state = reducer(undefined, { type: 'unknown' } as any) as SsoProviderState;
    expect(state.providers).toEqual([]);
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
    expect(state.hasActiveProvider).toBe(false);
    expect(state.initialFetchAttempted).toBe(false);
  });

  it('handles clearSsoProviders by resetting fields', () => {
    const pre: SsoProviderState = {
      providers: [makeProvider('p1', true, true)],
      loading: true,
      error: 'some error',
      hasActiveProvider: true,
      initialFetchAttempted: true,
    };

    const next = reducer(pre, clearSsoProviders());

    expect(next.providers).toEqual([]);
    expect(next.loading).toBe(false);
    expect(next.error).toBeNull();
    expect(next.hasActiveProvider).toBe(false);
    // clearSsoProviders does not touch initialFetchAttempted
    expect(next.initialFetchAttempted).toBe(true);
  });

  it('updates provider is_enable when provider exists', () => {
    const pre: SsoProviderState = {
      providers: [makeProvider('p1', false, false), makeProvider('p2', false, true)],
      loading: false,
      error: null,
      hasActiveProvider: false,
      initialFetchAttempted: false,
    };

    const action = updateProviderEnable({ providerId: 'p1', isEnabled: true });
    const next = reducer(pre, action);

    const p1 = next.providers.find(p => p.provider_id === 'p1');
    const p2 = next.providers.find(p => p.provider_id === 'p2');
    expect(p1).toBeDefined();
    expect(p1!.is_enable).toBe(true);
    expect(p2).toBeDefined();
    expect(p2!.is_enable).toBe(true);
  });

  it("doesn't change state when updateProviderEnable target not found", () => {
    const pre: SsoProviderState = {
      providers: [makeProvider('p1', false, false)],
      loading: false,
      error: null,
      hasActiveProvider: false,
      initialFetchAttempted: false,
    };

    const next = reducer(pre, updateProviderEnable({ providerId: 'missing', isEnabled: true }));
    expect(next).toEqual(pre);
  });

  it('handles fetchSsoProviders.pending by setting loading and initialFetchAttempted', () => {
    const pre: SsoProviderState = {
      providers: [],
      loading: false,
      error: 'err',
      hasActiveProvider: false,
      initialFetchAttempted: false,
    };

    const next = reducer(pre, { type: fetchSsoProviders.pending.type });
    expect(next.loading).toBe(true);
    expect(next.error).toBeNull();
    expect(next.initialFetchAttempted).toBe(true);
  });

  it('handles fetchSsoProviders.fulfilled and sets hasActiveProvider true when any active', () => {
    const payload = [makeProvider('p1', false, false), makeProvider('p2', true, false)];
    const pre: SsoProviderState = {
      providers: [],
      loading: true,
      error: null,
      hasActiveProvider: false,
      initialFetchAttempted: true,
    };

    const next = reducer(pre, { type: fetchSsoProviders.fulfilled.type, payload });
    expect(next.loading).toBe(false);
    expect(next.providers).toEqual(payload);
    expect(next.hasActiveProvider).toBe(true);
  });

  it('handles fetchSsoProviders.fulfilled and sets hasActiveProvider false when none active', () => {
    const payload = [makeProvider('p1', false, false), makeProvider('p2', false, false)];
    const pre: SsoProviderState = {
      providers: [],
      loading: true,
      error: null,
      hasActiveProvider: true,
      initialFetchAttempted: true,
    };

    const next = reducer(pre, { type: fetchSsoProviders.fulfilled.type, payload });
    expect(next.loading).toBe(false);
    expect(next.providers).toEqual(payload);
    expect(next.hasActiveProvider).toBe(false);
  });

  it('handles fetchSsoProviders.rejected with an error message', () => {
    const pre: SsoProviderState = {
      providers: [],
      loading: true,
      error: null,
      hasActiveProvider: false,
      initialFetchAttempted: true,
    };

    const next = reducer(pre, { type: fetchSsoProviders.rejected.type, error: { message: 'network failure' } });
    expect(next.loading).toBe(false);
    expect(next.error).toBe('network failure');
  });

  it('handles fetchSsoProviders.rejected without a message and uses default', () => {
    const pre: SsoProviderState = {
      providers: [],
      loading: true,
      error: null,
      hasActiveProvider: false,
      initialFetchAttempted: true,
    };

    const next = reducer(pre, { type: fetchSsoProviders.rejected.type, error: {} as any });
    expect(next.loading).toBe(false);
    expect(next.error).toBe('Failed to fetch SSO providers');
  });
});
