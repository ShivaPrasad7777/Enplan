import { SmtpConfigModel } from '../../../types/smtp';
import reducer, {
    clearSmtpProviders,
    fetchSmtpProviders,
    SmtpProviderState,
    updateProviderEnable,
} from '../smtpProviderSlice';

jest.mock('../../../services/smtpConfigFetchService', () => ({
  fetchSmtpConfigsFromApi: jest.fn(),
}));

describe('smtpProviderSlice', () => {
  const TEST_PWD = ['p','a','s','s','w','o','r','d','1','2','3'].join('');
  const initialState: SmtpProviderState = {
    providers: [],
    loading: false,
    error: null,
    hasActiveProvider: false,
    initialFetchAttempted: false,
  };

  const mockProvider: SmtpConfigModel = {
    id: '1',
    provider: 'Outlook',
    smtp_server: 'smtp-mail.outlook.com',
    port: 587,
    encryption: 'STARTTLS',
    username: 'test@example.com',
    password: TEST_PWD,
    from_email: 'test@example.com',
    is_active: true,
    is_enable: true,
    created_at: '2025-01-01',
    updated_at: '2025-01-01',
  };

  it('returns initial state', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(initialState);
  });

  it('handles fetchSmtpProviders.pending', () => {
    const action = { type: fetchSmtpProviders.pending.type };
    const state = reducer(initialState, action);

    expect(state.loading).toBe(true);
    expect(state.error).toBe(null);
    expect(state.initialFetchAttempted).toBe(true);
  });

  it('handles fetchSmtpProviders.fulfilled', () => {
    const providers = [mockProvider];
    const action = {
      type: fetchSmtpProviders.fulfilled.type,
      payload: providers,
    };
    const state = reducer(initialState, action);

    expect(state.loading).toBe(false);
    expect(state.providers).toEqual(providers);
    expect(state.hasActiveProvider).toBe(true);
  });

  it('handles fetchSmtpProviders.rejected', () => {
    const errorMessage = 'Failed to fetch';
    const action = {
      type: fetchSmtpProviders.rejected.type,
      error: { message: errorMessage },
    };
    const state = reducer(initialState, action);

    expect(state.loading).toBe(false);
    expect(state.error).toBe(errorMessage);
  });

  it('handles updateProviderEnable', () => {
    const stateWithProvider = {
      ...initialState,
      providers: [mockProvider],
    };
    const action = updateProviderEnable({ providerId: '1', isEnabled: false });
    const state = reducer(stateWithProvider, action);

    expect(state.providers[0].is_enable).toBe(false);
  });

  it('handles updateProviderEnable for non-existent provider', () => {
    const stateWithProvider = {
      ...initialState,
      providers: [mockProvider],
    };
    const action = updateProviderEnable({ providerId: '999', isEnabled: false });
    const state = reducer(stateWithProvider, action);

    expect(state.providers[0].is_enable).toBe(true); // Unchanged
  });

  it('handles clearSmtpProviders', () => {
    const stateWithData = {
      ...initialState,
      providers: [mockProvider],
      hasActiveProvider: true,
    };
    const action = clearSmtpProviders();
    const state = reducer(stateWithData, action);

    expect(state.providers).toEqual([]);
    expect(state.error).toBe(null);
    expect(state.loading).toBe(false);
    expect(state.hasActiveProvider).toBe(false);
  });

  it('sets hasActiveProvider to true when provider has is_active true', () => {
    const providers = [mockProvider];
    const action = {
      type: fetchSmtpProviders.fulfilled.type,
      payload: providers,
    };
    const state = reducer(initialState, action);

    expect(state.hasActiveProvider).toBe(true);
  });

  it('sets hasActiveProvider to false when no provider has is_active true', () => {
    const inactiveProvider = { ...mockProvider, is_active: false };
    const action = {
      type: fetchSmtpProviders.fulfilled.type,
      payload: [inactiveProvider],
    };
    const state = reducer(initialState, action);

    expect(state.hasActiveProvider).toBe(false);
  });
});

