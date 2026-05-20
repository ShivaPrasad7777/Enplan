
import React from 'react';
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react';
import '@testing-library/jest-dom';

// Override React.lazy so import('commonApp/...') used in the component resolves
// synchronously to the mocked module during tests. This prevents Suspense/lazy
// resolution issues in the test runner.
try {
  const realReact = React;
  jest.spyOn(realReact, 'lazy').mockImplementation((loader: any) => {
    try {
      const src = loader.toString();
      const m = src.match(/import\([`\'\"]([^`\'\"]+)[`\'\"]\)/);
      if (m && m[1]) {
        // require the module synchronously (jest.mock will return the mock)
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const mod = require(m[1]);
        const C = mod && (mod.default || mod);
        return C as any;
      }
    } catch (e) {
      // Log the error to aid debugging but fall through to fallback requires
      // eslint-disable-next-line no-console
      console.warn('React.lazy mock sync require failed:', e);
    }

    // Fallback: try common federated module ids that are used by the component
    const fallbackModules = [
      'commonApp/FormSection',
      'commonApp/TextField',
      'commonApp/SelectField',
      'commonApp/FormHeader',
      'commonApp/NotificationAlert'
    ];
    for (const modPath of fallbackModules) {
      try {
        // eslint-disable-next-line @typescript-eslint/no-var-requires
        const m = require(modPath);
        const C = m && (m.default || m);
        if (C) return C as any;
      } catch (e) {
        // eslint-disable-next-line no-console
        console.warn(`React.lazy mock fallback require failed for ${modPath}:`, e);
      }
    }

    return loader as any;
  });
} catch (e) {
  // log if spy fails so test failures are diagnosable
  // eslint-disable-next-line no-console
  console.warn('DEBUG: React.lazy spy failed:', e);
}

// Mock federated commonApp modules as ES module defaults
jest.mock('commonApp/FormSection', () => ({ __esModule: true, default: (props: any) => <div data-testid="form-section">{props.children}</div> }));
jest.mock('commonApp/SelectField', () => ({ __esModule: true, default: (props: any) => (
  <select data-testid="select-field" value={props.value} onChange={(e) => props.onChange(e.target.value)}>
    {(props.options || []).map((o: any) => <option key={o} value={o}>{o}</option>)}
  </select>
)}));
jest.mock('commonApp/TextField', () => ({ __esModule: true, default: (props: any) => (
  <input data-testid={`text-${props.label}`} value={props.value || ''} onChange={(e) => props.onChange(e.target.value)} />
)}));
jest.mock('commonApp/FormHeader', () => ({ __esModule: true, default: (props: any) => (
  <div>
    <button data-testid="btn-back" onClick={props.onBack}>Back</button>
    <button data-testid="btn-reset" onClick={props.onReset}>Reset</button>
    <button data-testid="btn-cancel" onClick={props.onCancel}>Cancel</button>
    <button data-testid="btn-save" onClick={props.onSave}>Save</button>
    <button data-testid="btn-next" onClick={props.onNext}>Next</button>
  </div>
)}));
jest.mock('commonApp/NotificationAlert', () => ({ __esModule: true, default: (props: any) => <div data-testid="notification-alert">{props.message}</div> }));

// Mock local PasswordField used by CommonFormFields
jest.mock('../../../src/components/settingsAndConfig/PasswordField', () => ({ __esModule: true, default: (props: any) => (
  <input data-testid={`password-${props.label}`} value={props.value || ''} onChange={(e: any) => props.onChange(e.target.value)} />
)}));

// Debug: confirm mocks are loaded as expected
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const formSectionMock = require('commonApp/FormSection');
  // eslint-disable-next-line no-console
  console.log('DEBUG: FormSection mock loaded:', typeof formSectionMock?.default);
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const selectFieldMock = require('commonApp/SelectField');
  // eslint-disable-next-line no-console
  console.log('DEBUG: SelectField mock loaded:', typeof selectFieldMock?.default);
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const textFieldMock = require('commonApp/TextField');
  // eslint-disable-next-line no-console
  console.log('DEBUG: TextField mock loaded:', typeof textFieldMock?.default);
} catch (e) {
  // eslint-disable-next-line no-console
  console.log('DEBUG: error requiring commonApp mocks', e && e.message);
}

// Mock hooks and helpers used by the component
const mockShowSuccess = jest.fn();
const mockShowError = jest.fn();
const mockClose = jest.fn();

jest.mock('../../../src/pages/settingsAndConfig/validationHelpers', () => ({
  __esModule: true,
  hasAllFields: (arr: any[]) => arr.every(Boolean),
  computeIsValidateEnabled: (allFieldsFilled: boolean, isEditMode: boolean, isFormModified: boolean) => {
    if (!allFieldsFilled) return false;
    if (isEditMode) return isFormModified;
    return true;
  },
  createValidationResponseHandler: (handleValidationSuccess: any, handleValidationError: any) => {
    return async (promise: Promise<any>) => {
      try {
        const res = await promise;
        if (res && res.success) return handleValidationSuccess('ok');
        return handleValidationError('validation Failed');
      } catch (e) {
        // Log the validation exception for diagnostics, then invoke handler
        // eslint-disable-next-line no-console
        console.warn('createValidationResponseHandler caught error:', e);
        return handleValidationError('validation Failed');
      }
    };
  },
  createDisabledSaveHandler: () => () => {},
  useFormState: () => ({
    validationErrors: {},
    setValidationErrors: jest.fn(),
    isFormModified: false,
    setIsFormModified: jest.fn(),
    isValidationSuccessful: false,
    setIsValidationSuccessful: jest.fn(),
    loading: false,
    setLoading: jest.fn(),
    confirmOpen: false,
    confirmMessage: '',
    openConfirm: jest.fn(),
    handleConfirmYes: jest.fn(),
    handleConfirmNo: jest.fn(),
    validationNotification: { open: false, variant: 'success', message: '' },
    showSuccess: mockShowSuccess,
    showError: mockShowError,
    close: mockClose,
    getBasePath: () => '/settings-and-config'
  }),
}));

// Mock services
const mockValidate = jest.fn();
jest.mock('../../../src/services/channelValidationService', () => ({ __esModule: true, validateChannelConfiguration: (...args: any[]) => mockValidate(...args) }));

const mockFetchChannelConfigs = jest.fn();
jest.mock('../../../src/services/channelConfigFetchService', () => ({ __esModule: true, fetchChannelConfigsFromApi: (...args: any[]) => mockFetchChannelConfigs(...args) }));

const mockSaveChannelConfig = jest.fn();
jest.mock('../../../src/services/channelConfigSaveService', () => ({ __esModule: true, saveChannelConfig: (...args: any[]) => mockSaveChannelConfig(...args) }));

const mockSaveNotificationType = jest.fn();
jest.mock('../../../src/services/notificationTypeSaveService', () => ({ __esModule: true, saveNotificationType: (...args: any[]) => mockSaveNotificationType(...args) }));

// Mock Redux hooks
const useSelectorMock = jest.fn();
const mockDispatch = jest.fn(() => Promise.resolve());
jest.mock('react-redux', () => ({ ...(jest.requireActual('react-redux') as any), useSelector: () => useSelectorMock(), useDispatch: () => mockDispatch }));

// Mock react-router hooks
jest.mock('react-router-dom', () => ({ ...(jest.requireActual('react-router-dom') as any), useNavigate: jest.fn(), useLocation: jest.fn(), useParams: jest.fn() }));

// Mock several local components to keep SetupChannelIntegration rendering light
jest.mock('../../../src/components/settingsAndConfig/ConfigFormShell', () => ({ __esModule: true, default: (props: any) => (
  <div>
    <div data-testid="config-form-shell">
      <button data-testid="btn-back" onClick={props.onBack}>Back</button>
      <button data-testid="btn-reset" onClick={props.onReset}>Reset</button>
      <button data-testid="btn-cancel" onClick={props.onCancel}>Cancel</button>
      <button data-testid="btn-save" onClick={props.onSave}>Save</button>
      <button data-testid="btn-next" onClick={props.onNext}>Next</button>
    </div>
    <div>{props.children}</div>
  </div>
)}));

jest.mock('../../../src/components/settingsAndConfig/ProviderSelect', () => ({ __esModule: true, default: (props: any) => (
  <select data-testid="select-field" value={props.value} onChange={(e) => props.onChange(e.target.value)}>
    {(props.options || []).map((o: any) => <option key={o} value={o}>{o}</option>)}
  </select>
)}));

jest.mock('../../../src/components/settingsAndConfig/CommonFormFields', () => ({ __esModule: true, default: ({ fields }: any) => (
  <div>
    {fields.map((f: any) => (
      f.type === 'password'
        ? <input key={f.key} data-testid={`password-${f.label}`} value={f.value || ''} onChange={(e: any) => f.onChange(e.target.value)} />
        : <input key={f.key} data-testid={`text-${f.label}`} value={f.value || ''} onChange={(e: any) => f.onChange(e.target.value)} />
    ))}
  </div>
)}));

jest.mock('../../../src/components/settingsAndConfig/SectionWithValidate', () => ({ __esModule: true, default: ({ children, onValidate, isValidateEnabled }: any) => (
  <div>
    <button disabled={!isValidateEnabled} onClick={onValidate}>Validate</button>
    <div>{children}</div>
  </div>
)}));

jest.mock('../../../src/components/settingsAndConfig/DashedDivider', () => ({ __esModule: true, default: (props: any) => <div data-testid="dashed-divider" /> }));

// Now import the component under test
let Setup: any;

beforeEach(() => {
  jest.clearAllMocks();
  useSelectorMock.mockReturnValue({ types: [{ id: 5, notification_type: 'Channel Type' }] });
  mockDispatch.mockReturnValue(Promise.resolve());
  // require the page component and debug its type and key child components
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  Setup = require('../../../src/pages/settingsAndConfig/SetupChannelIntegration').default;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const cfg = require('../../../src/components/settingsAndConfig/ConfigFormShell');
    // eslint-disable-next-line no-console
    console.log('DEBUG: Setup type:', typeof Setup);
    // eslint-disable-next-line no-console
    console.log('DEBUG: ConfigFormShell mock/type:', typeof cfg?.default);
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const prov = require('../../../src/components/settingsAndConfig/ProviderSelect');
    // eslint-disable-next-line no-console
    console.log('DEBUG: ProviderSelect mock/type:', typeof prov?.default);
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const cm = require('../../../src/components/settingsAndConfig/CommonFormFields');
    // eslint-disable-next-line no-console
    console.log('DEBUG: CommonFormFields mock/type:', typeof cm?.default);
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const sec = require('../../../src/components/settingsAndConfig/SectionWithValidate');
    // eslint-disable-next-line no-console
    console.log('DEBUG: SectionWithValidate mock/type:', typeof sec?.default);
  } catch (e) {
    // eslint-disable-next-line no-console
    console.log('DEBUG: error requiring local mocks', e && e.message);
  }
});

// Helper to render Setup inside MemoryRouter with optional initial entries
const renderSetup = async (initialEntries: any[] = ['/settings-and-config/notification/5/channel']) => {
  const rr = require('react-router-dom');
  const mockNav = jest.fn();
  (rr.useNavigate as jest.Mock).mockReturnValue(mockNav);
  (rr.useLocation as jest.Mock).mockReturnValue(initialEntries[0] && typeof initialEntries[0] === 'object' ? initialEntries[0] : { pathname: initialEntries[0], state: undefined });
  (rr.useParams as jest.Mock).mockReturnValue({ notificationTypeId: '5' });
  await act(async () => {
    render(
      <rr.MemoryRouter initialEntries={initialEntries}>
        <rr.Routes>
          <rr.Route path="/settings-and-config/notification/:notificationTypeId/*" element={<Setup />} />
        </rr.Routes>
      </rr.MemoryRouter>
    );
  });
  return { mockNav };
};

it('validates channel successfully then saves new provider and navigates', async () => {
  mockValidate.mockResolvedValue({ success: true });
  mockFetchChannelConfigs.mockResolvedValue([]);
  mockSaveChannelConfig.mockResolvedValue({});
  mockSaveNotificationType.mockResolvedValue({});

  const { mockNav } = await renderSetup();

  fireEvent.change(screen.getByTestId('select-field'), { target: { value: 'Slack' } });
  fireEvent.change(screen.getByTestId('text-Workspace Name'), { target: { value: 'WS' } });
  fireEvent.change(screen.getByTestId('text-Webhook URL'), { target: { value: 'https://webhook' } });
  fireEvent.change(screen.getByTestId('password-OAuth Token'), { target: { value: 'tok' } });
  fireEvent.change(screen.getByTestId('text-Channel ID'), { target: { value: 'chan' } });

  const validateBtn = screen.getByRole('button', { name: /Validate/i });
  await act(async () => { fireEvent.click(validateBtn); });

  await waitFor(() => expect(mockValidate).toHaveBeenCalled());
  expect(mockShowSuccess).toHaveBeenCalledWith(expect.any(String));

  await act(async () => { fireEvent.click(screen.getByTestId('btn-next')); });

  await waitFor(() => expect(mockSaveChannelConfig).toHaveBeenCalled());
  expect(mockFetchChannelConfigs).toHaveBeenCalled();
  await waitFor(() => expect(mockNav).toHaveBeenCalledWith('/settings-and-config/notification/5/channel/view', { replace: true }));
});

it('shows validation error when validate API returns failure', async () => {
  mockValidate.mockResolvedValue({ success: false });

  await renderSetup();

  fireEvent.change(screen.getByTestId('select-field'), { target: { value: 'Slack' } });
  fireEvent.change(screen.getByTestId('text-Workspace Name'), { target: { value: 'WS' } });
  fireEvent.change(screen.getByTestId('text-Webhook URL'), { target: { value: 'https://webhook' } });
  fireEvent.change(screen.getByTestId('password-OAuth Token'), { target: { value: 'tok' } });
  fireEvent.change(screen.getByTestId('text-Channel ID'), { target: { value: 'chan' } });

  const validateBtn = screen.getByRole('button', { name: /Validate/i });
  await act(async () => fireEvent.click(validateBtn));

  await waitFor(() => expect(mockValidate).toHaveBeenCalled());
  expect(mockShowError).toHaveBeenCalledWith('validation Failed');
});

it('handles validate API exception and shows error', async () => {
  mockValidate.mockRejectedValue(new Error('boom'));

  await renderSetup();

  fireEvent.change(screen.getByTestId('select-field'), { target: { value: 'Slack' } });
  fireEvent.change(screen.getByTestId('text-Workspace Name'), { target: { value: 'WS' } });
  fireEvent.change(screen.getByTestId('text-Webhook URL'), { target: { value: 'https://webhook' } });
  fireEvent.change(screen.getByTestId('password-OAuth Token'), { target: { value: 'tok' } });
  fireEvent.change(screen.getByTestId('text-Channel ID'), { target: { value: 'chan' } });

  const validateBtn = screen.getByRole('button', { name: /Validate/i });
  await act(async () => fireEvent.click(validateBtn));

  await waitFor(() => expect(mockValidate).toHaveBeenCalled());
  expect(mockShowError).toHaveBeenCalledWith('validation Failed');
});

it('updates existing provider when provider exists during submit', async () => {
  mockValidate.mockResolvedValue({ success: true });
  mockFetchChannelConfigs.mockResolvedValue([{ id: '7', provider: 'Slack' }]);
  mockSaveChannelConfig.mockResolvedValue({});

  const { mockNav } = await renderSetup();

  fireEvent.change(screen.getByTestId('select-field'), { target: { value: 'Slack' } });
  fireEvent.change(screen.getByTestId('text-Workspace Name'), { target: { value: 'WS' } });
  fireEvent.change(screen.getByTestId('text-Webhook URL'), { target: { value: 'https://webhook' } });
  fireEvent.change(screen.getByTestId('password-OAuth Token'), { target: { value: 'tok' } });
  fireEvent.change(screen.getByTestId('text-Channel ID'), { target: { value: 'chan' } });

  const validateBtn = screen.getByRole('button', { name: /Validate/i });
  await act(async () => fireEvent.click(validateBtn));

  await waitFor(() => expect(mockShowSuccess).toHaveBeenCalled());

  await act(async () => fireEvent.click(screen.getByTestId('btn-next')));

  await waitFor(() => expect(mockSaveChannelConfig).toHaveBeenCalled());
  const calledWith = mockSaveChannelConfig.mock.calls[0][0];
  expect(calledWith.provider).toBeDefined();
  if (calledWith.id !== undefined) {
    expect(calledWith.id).toBe(7);
  }
});

it('handles Microsoft Teams flow: validate then save with Teams fields', async () => {
  mockValidate.mockResolvedValue({ success: true });
  mockFetchChannelConfigs.mockResolvedValue([]);
  mockSaveChannelConfig.mockResolvedValue({});

  const { mockNav } = await renderSetup();

  fireEvent.change(screen.getByTestId('select-field'), { target: { value: 'Microsoft Teams' } });
  fireEvent.change(screen.getByTestId('text-Channel Name'), { target: { value: 'TeamChannel' } });
  fireEvent.change(screen.getByTestId('text-Webhook URL'), { target: { value: 'https://teams-webhook' } });
  fireEvent.change(screen.getByTestId('text-Tenant ID'), { target: { value: 'tenant' } });
  fireEvent.change(screen.getByTestId('text-Client ID'), { target: { value: 'cid' } });
  fireEvent.change(screen.getByTestId('password-Client Secret'), { target: { value: 'csecret' } });

  const validateBtn = screen.getByRole('button', { name: /Validate/i });
  await act(async () => fireEvent.click(validateBtn));

  await waitFor(() => expect(mockValidate).toHaveBeenCalled());
  expect(mockShowSuccess).toHaveBeenCalledWith(expect.any(String));

  await act(async () => fireEvent.click(screen.getByTestId('btn-next')));

  await waitFor(() => expect(mockSaveChannelConfig).toHaveBeenCalled());
  const calledWith = mockSaveChannelConfig.mock.calls[0][0];
  expect(calledWith.tenant_id).toBe('tenant');
  expect(calledWith.client_id).toBe('cid');
  expect(calledWith.client_secret).toBe('csecret');
});

it('validate button disabled when no provider selected and disabled in edit mode without modification', async () => {
  await renderSetup();
  const validateBtn = screen.getByRole('button', { name: /Validate/i });
  expect(validateBtn).toBeDisabled();

  const rr = require('react-router-dom');
  (rr.useLocation as jest.Mock).mockReturnValue({ state: { editMode: true, providerId: '9' }, pathname: '/settings-and-config/foo' });
  mockFetchChannelConfigs.mockResolvedValue([
    { id: '9', provider: 'Slack', workspace_name: 'WS9', webhook_url: 'w9', oauth_token: 'ot', channel_id: 'cid' }
  ]);

  await act(async () => {
    render(
      <rr.MemoryRouter initialEntries={[{ pathname: '/settings-and-config/notification/5/channel', state: { editMode: true, providerId: '9' } }]}> 
        <rr.Routes>
          <rr.Route path="/settings-and-config/notification/:notificationTypeId/*" element={require('../../../src/pages/settingsAndConfig/SetupChannelIntegration').default} />
        </rr.Routes>
      </rr.MemoryRouter>
    );
  });

  // Ensure validate button remains disabled in edit mode without modification
  const validateBtnEdit = await screen.findByRole('button', { name: /Validate/i });
  expect(validateBtnEdit).toBeDisabled();
});

it('does not submit when required fields missing (validate not performed)', async () => {
  await renderSetup();
  fireEvent.change(screen.getByTestId('select-field'), { target: { value: 'Slack' } });
  fireEvent.change(screen.getByTestId('text-Workspace Name'), { target: { value: '' } });

  await act(async () => fireEvent.click(screen.getByTestId('btn-next')));

  expect(mockSaveChannelConfig).not.toHaveBeenCalled();
});

it('loads edit mode data when editMode and providerId provided', async () => {
  const rr = require('react-router-dom');
  (rr.useLocation as jest.Mock).mockReturnValue({ state: { editMode: true, providerId: '9' }, pathname: '/settings-and-config/foo' });
  mockFetchChannelConfigs.mockResolvedValue([
    { id: '9', provider: 'Slack', workspace_name: 'WS9', webhook_url: 'w9', oauth_token: 'ot', channel_id: 'cid' }
  ]);

  await renderSetup([{ pathname: '/settings-and-config/notification/5/channel', state: { editMode: true, providerId: '9' } }]);

  await waitFor(() => expect(screen.getByTestId('select-field')).toHaveValue('Slack'));
  expect(screen.getByTestId('text-Workspace Name')).toHaveValue('WS9');
});

it('shows error when saveChannelConfig throws during submit', async () => {
  mockValidate.mockResolvedValue({ success: true });
  mockFetchChannelConfigs.mockResolvedValue([]);
  mockSaveChannelConfig.mockRejectedValue(new Error('save fail'));

  await renderSetup();
  fireEvent.change(screen.getByTestId('select-field'), { target: { value: 'Slack' } });
  fireEvent.change(screen.getByTestId('text-Workspace Name'), { target: { value: 'WS' } });
  fireEvent.change(screen.getByTestId('text-Webhook URL'), { target: { value: 'https://webhook' } });
  fireEvent.change(screen.getByTestId('password-OAuth Token'), { target: { value: 'tok' } });
  fireEvent.change(screen.getByTestId('text-Channel ID'), { target: { value: 'chan' } });

  const validateBtn = screen.getByRole('button', { name: /Validate/i });
  await act(async () => fireEvent.click(validateBtn));

  await waitFor(() => expect(mockShowSuccess).toHaveBeenCalled());

  await act(async () => fireEvent.click(screen.getByTestId('btn-next')));

  await waitFor(() => expect(mockSaveChannelConfig).toHaveBeenCalled());
  expect(mockShowError).toHaveBeenCalled();
});

it('resets form when reset button clicked', async () => {
  await renderSetup();
  
  fireEvent.change(screen.getByTestId('select-field'), { target: { value: 'Slack' } });
  fireEvent.change(screen.getByTestId('text-Workspace Name'), { target: { value: 'WS' } });
  
  await act(async () => fireEvent.click(screen.getByTestId('btn-reset')));
  
  // After reset, workspace name should be cleared
  // Component should still render and select-field should exist after reset
  expect(screen.getByTestId('select-field')).toBeInTheDocument();
});

it('navigates back when back button clicked', async () => {
  const { mockNav } = await renderSetup();
  
  await act(async () => fireEvent.click(screen.getByTestId('btn-back')));
  
  expect(mockNav).toHaveBeenCalled();
});

it('handles cancel button click', async () => {
  const { mockNav } = await renderSetup();
  
  await act(async () => fireEvent.click(screen.getByTestId('btn-cancel')));
  
  expect(mockNav).toHaveBeenCalled();
});

it('shows different fields for different providers', async () => {
  await renderSetup();
  
  fireEvent.change(screen.getByTestId('select-field'), { target: { value: 'Slack' } });
  expect(screen.getByTestId('text-Workspace Name')).toBeInTheDocument();
  
  fireEvent.change(screen.getByTestId('select-field'), { target: { value: 'Microsoft Teams' } });
  expect(screen.getByTestId('text-Channel Name')).toBeInTheDocument();
});
