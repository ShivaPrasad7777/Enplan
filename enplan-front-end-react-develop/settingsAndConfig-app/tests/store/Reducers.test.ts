import { jest } from '@jest/globals';
import reducer, { clearChannelProviders, updateProviderEnable, fetchChannelProviders, ChannelConfigModel } from '../../src/store/Reducers/channelProviderSlice';

jest.mock('../../src/services/channelConfigFetchService', () => ({
  fetchChannelConfigsFromApi: jest.fn(),
}));

import * as svc from '../../src/services/channelConfigFetchService';


describe('channelProviderSlice reducer and thunk', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('initial state', () => {
    // @ts-ignore
    const state = reducer(undefined, { type: '@@INIT' });
    expect(state.providers).toEqual([]);
    expect(state.loading).toBe(false);
    expect(state.error).toBeNull();
    expect(state.hasActiveProvider).toBe(false);
    expect(state.initialFetchAttempted).toBe(false);
  });

  test('clearChannelProviders resets state', () => {
    const prev = {
      providers: [{ id: '1', provider: 'p', is_active: true } as ChannelConfigModel],
      loading: true,
      error: 'err',
      hasActiveProvider: true,
      initialFetchAttempted: false,
    } as any;

    const next = reducer(prev, clearChannelProviders());

    expect(next.providers).toEqual([]);
    expect(next.loading).toBe(false);
    expect(next.error).toBeNull();
    expect(next.hasActiveProvider).toBe(false);
    expect(next.initialFetchAttempted).toBe(true);
  });

  test('updateProviderEnable toggles provider flags and hasActiveProvider', () => {
    const prev = {
      providers: [
        { id: 'a', provider: 'p1', is_active: false, is_enable: false } as any,
        { id: 'b', provider: 'p2', is_active: true, is_enable: true } as any,
      ],
      loading: false,
      error: null,
      hasActiveProvider: true,
      initialFetchAttempted: true,
    } as any;

    const next = reducer(prev, updateProviderEnable({ providerId: 'a', isEnabled: true }));

    expect(next.providers.find((p: any) => p.id === 'a')!.is_enable).toBe(true);
    expect(next.providers.find((p: any) => p.id === 'a')!.is_active).toBe(true);
    expect(next.hasActiveProvider).toBe(true);

    // disable b
    const next2 = reducer(next, updateProviderEnable({ providerId: 'b', isEnabled: false }));
    expect(next2.providers.find((p: any) => p.id === 'b')!.is_enable).toBe(false);
    expect(next2.providers.find((p: any) => p.id === 'b')!.is_active).toBe(false);
    // after disabling b there is still a active provider (a)
    expect(next2.hasActiveProvider).toBe(true);
  });

  test('fetchChannelProviders pending -> fulfilled updates providers and hasActiveProvider', async () => {
    const fakeProviders: ChannelConfigModel[] = [
      { id: '1', provider: 'p', is_active: true } as any,
      { id: '2', provider: 'q', is_active: false } as any,
    ];

    (svc.fetchChannelConfigsFromApi as jest.Mock).mockResolvedValue(fakeProviders);

    const dispatched: any[] = [];
    const dispatch = (a: any) => {
      dispatched.push(a);
      return a;
    };

    // call the thunk directly
    await fetchChannelProviders()(dispatch as any, () => ({}), undefined as any);

    const pending = dispatched.find((a: any) => a.type && a.type.endsWith('/pending'));
    const fulfilled = dispatched.find((a: any) => a.type && a.type.endsWith('/fulfilled'));

    expect(pending).toBeDefined();
    expect(fulfilled).toBeDefined();
    expect(fulfilled.payload).toBe(fakeProviders);

    // apply reducer to simulate store updates
    let state = reducer(undefined as any, pending);
    expect(state.loading).toBe(true);
    expect(state.initialFetchAttempted).toBe(true);

    state = reducer(state, fulfilled);
    expect(state.loading).toBe(false);
    expect(state.providers).toBe(fakeProviders);
    expect(state.hasActiveProvider).toBe(true);
  });

  test('fetchChannelProviders handles rejection and sets error', async () => {
    const err = new Error('boom');
    (svc.fetchChannelConfigsFromApi as jest.Mock).mockRejectedValue(err);

    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const dispatched: any[] = [];
    const dispatch = (a: any) => {
      dispatched.push(a);
      return a;
    };

    await fetchChannelProviders()(dispatch as any, () => ({}), undefined as any);

    // The thunk's payload creator catches errors and returns [], so the thunk will be fulfilled
    const fulfilled = dispatched.find((a: any) => a.type && a.type.endsWith('/fulfilled'));
    expect(fulfilled).toBeDefined();
    expect(fulfilled.payload).toEqual([]);
    expect(errSpy).toHaveBeenCalled();

    // Now explicitly simulate a rejected action to exercise reducer's rejected branch
    const rejectedAction = {
      type: fetchChannelProviders.rejected.type,
      error: { message: 'boom' },
    } as any;

    const state = reducer(undefined as any, rejectedAction);
    expect(state.loading).toBe(false);
    expect(state.error).toBe('boom');

    errSpy.mockRestore();
  });

  test('fetchChannelProviders rejected with no error message uses default', async () => {
    // Simulate a rejected action with no error.message
    const rejectedAction = {
      type: fetchChannelProviders.rejected.type,
      error: {},
    } as any;

    const state = reducer(undefined as any, rejectedAction);
    expect(state.loading).toBe(false);
    expect(state.error).toBe('Failed to fetch channel providers');
  });

  test('fetchChannelProviders rejected with undefined error uses default', async () => {
    // Simulate a rejected action with undefined error
    const rejectedAction = {
      type: fetchChannelProviders.rejected.type,
      error: undefined,
    } as any;

    const state = reducer(undefined as any, rejectedAction);
    expect(state.loading).toBe(false);
    expect(state.error).toBe('Failed to fetch channel providers');
  });

  test('fulfilled with empty array sets hasActiveProvider false', async () => {
    (svc.fetchChannelConfigsFromApi as jest.Mock).mockResolvedValue([]);
    const dispatched: any[] = [];
    const dispatch = (a: any) => {
      dispatched.push(a);
      return a;
    };

    await fetchChannelProviders()(dispatch as any, () => ({}), undefined as any);
    const fulfilled = dispatched.find((a: any) => a.type && a.type.endsWith('/fulfilled'));
    expect(fulfilled).toBeDefined();

    // apply reducer
    let state = reducer(undefined as any, fulfilled);
    expect(state.providers).toEqual([]);
    expect(state.hasActiveProvider).toBe(false);
  });

  test('updateProviderEnable when provider not found keeps state unchanged', () => {
    const prev = {
      providers: [{ id: 'x', provider: 'px', is_active: false, is_enable: false }],
      loading: false,
      error: null,
      hasActiveProvider: false,
      initialFetchAttempted: true,
    } as any;

    const next = reducer(prev, updateProviderEnable({ providerId: 'not-exist', isEnabled: true }));
    expect(next.providers).toEqual(prev.providers);
    expect(next.hasActiveProvider).toBe(false);
  });
});
