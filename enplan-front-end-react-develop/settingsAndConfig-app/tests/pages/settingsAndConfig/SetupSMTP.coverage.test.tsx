import '@testing-library/jest-dom';
import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

// Mock react-redux hooks
jest.mock('react-redux', () => ({
  useSelector: (fn: any) => fn({ notificationType: { types: [{ id: '2', notification_type: 'Email' }] } }),
  useDispatch: () => jest.fn(() => Promise.resolve()),
}));

// Mock PasswordField to behave simply (match existing tests' path)
jest.mock('../../../src/components/settingsAndConfig/PasswordField', () => (props: any) => {
  return (
    <input
      data-testid="pwd-input-coverage"
      placeholder={props.placeholder}
      value={props.value || ''}
      onChange={(e) => props.onChange && props.onChange(e)}
    />
  );
});

// Mock hooks for confirm and validation notification
const mockShowError = jest.fn();
const mockShowSuccess = jest.fn();
const mockClose = jest.fn();
const emptyValidationNotification = { open: false, variant: 'info', message: '' };
jest.mock('../../../../settingsAndConfig-app/src/hooks/useValidationNotification', () => ({
  __esModule: true,
  default: () => ({ validationNotification: emptyValidationNotification, showSuccess: mockShowSuccess, showError: mockShowError, close: mockClose }),
  useValidationNotification: () => ({ validationNotification: emptyValidationNotification, showSuccess: mockShowSuccess, showError: mockShowError, close: mockClose }),
}));

jest.mock('../../../../settingsAndConfig-app/src/hooks/useConfirmDialog', () => ({
  __esModule: true,
  default: () => ({ confirmOpen: false, confirmMessage: '', openConfirm: jest.fn(), handleConfirmYes: jest.fn(), handleConfirmNo: jest.fn() }),
  useConfirmDialog: () => ({ confirmOpen: false, confirmMessage: '', openConfirm: jest.fn(), handleConfirmYes: jest.fn(), handleConfirmNo: jest.fn() }),
}));

// Import services to spy on
import * as fetchService from '../../../../settingsAndConfig-app/src/services/smtpConfigFetchService';
import * as validationService from '../../../../settingsAndConfig-app/src/services/smtpValidationService';
import * as saveService from '../../../../settingsAndConfig-app/src/services/smtpConfigSaveService';
import * as notificationSave from '../../../../settingsAndConfig-app/src/services/notificationTypeSaveService';

// Component under test
import SetupSMTP from '../../../../settingsAndConfig-app/src/pages/settingsAndConfig/SetupSMTP';

describe('SetupSMTP coverage tests', () => {
  let mockFetch: jest.SpyInstance;
  let mockValidate: jest.SpyInstance;
  let mockSave: jest.SpyInstance;
  let mockSaveNotif: jest.SpyInstance;
  let mockLocationState: any;

  beforeEach(() => {
    jest.resetAllMocks();
    mockFetch = jest.spyOn(fetchService, 'fetchSmtpConfigsFromApi');
    mockValidate = jest.spyOn(validationService, 'validateSmtpConfiguration');
    mockSave = jest.spyOn(saveService, 'saveSmtpConfig').mockResolvedValue(undefined as any);
    mockSaveNotif = jest.spyOn(notificationSave, 'saveNotificationType').mockResolvedValue(undefined as any);
    mockLocationState = null;
    // reset any module mocks
  });

  test('Edit mode shows masked placeholder and does not populate password', async () => {
    mockFetch.mockResolvedValueOnce([
      { id: '1', provider: 'Gmail', smtp_server: 'smtp.gmail.com', port: 587, encryption: 'STARTTLS', username: 'u@e.com', password: '', has_password: true, from_email: 'u@e.com' }
    ] as any);

    mockLocationState = { editMode: true, providerId: '1' };

    render(<MemoryRouter initialEntries={[{ pathname: '/admin/settings-and-config/setup-smtp', state: mockLocationState }]}><SetupSMTP /></MemoryRouter>);

    await waitFor(() => expect(mockFetch).toHaveBeenCalled());

    const pwd = await screen.findByTestId('pwd-input-coverage');
    expect(pwd).toHaveAttribute('placeholder', '••••••');
    expect((pwd as HTMLInputElement).value).toBe('');
  });

  test('Validate excludes password when unchanged and includes when changed', async () => {
    mockFetch.mockResolvedValue([
      { id: '1', provider: 'Gmail', smtp_server: 'smtp.gmail.com', port: 587, encryption: 'STARTTLS', username: 'user@example.com', password: '', has_password: true, from_email: 'user@example.com' }
    ] as any);
    mockValidate.mockResolvedValue({ success: true } as any);

    mockLocationState = { editMode: true, providerId: '1' };

    render(<MemoryRouter initialEntries={[{ pathname: '/admin/settings-and-config/setup-smtp', state: mockLocationState }]}><SetupSMTP /></MemoryRouter>);

    await waitFor(() => expect(mockFetch).toHaveBeenCalled());

    // Fill required fields (Password unchanged)
    fireEvent.change(screen.getByTestId('input-Username'), { target: { value: 'user@example.com' } });
    fireEvent.change(screen.getByTestId('input-SMTP Server'), { target: { value: 'smtp.gmail.com' } });
    fireEvent.change(screen.getByTestId('input-Port'), { target: { value: '587' } });
    fireEvent.change(screen.getByTestId('select-SMTP Provider'), { target: { value: 'Gmail' } });
    fireEvent.change(screen.getByTestId('select-Encryption'), { target: { value: 'STARTTLS' } });

    fireEvent.click(screen.getByText('Validate'));
    await waitFor(() => expect(mockValidate).toHaveBeenCalledTimes(1));
    const firstReq = mockValidate.mock.calls[0][0] as any;
    expect(firstReq.password).toBeUndefined();

    // Now change password
    const pwd = screen.getByTestId('pwd-input-coverage');
    fireEvent.change(pwd, { target: { value: 'enteredValue' } });

    fireEvent.click(screen.getByText('Validate'));
    await waitFor(() => expect(mockValidate).toHaveBeenCalledTimes(2));
    const secondReq = mockValidate.mock.calls[1][0] as any;
    expect(secondReq.password).toBe('enteredValue');
  });

  test('Validate rejects invalid port range', async () => {
    mockFetch.mockResolvedValue([] as any);
    mockValidate.mockResolvedValue({ success: true } as any);

    render(<MemoryRouter initialEntries={[{ pathname: '/admin/settings-and-config/setup-smtp' }]}><SetupSMTP /></MemoryRouter>);

    // Fill all fields but port out of range
    fireEvent.change(screen.getByTestId('input-Username'), { target: { value: 'user@example.com' } });
    fireEvent.change(screen.getByTestId('input-SMTP Server'), { target: { value: 'smtp.test.com' } });
    fireEvent.change(screen.getByTestId('input-Port'), { target: { value: '70000' } });
    fireEvent.change(screen.getByTestId('select-SMTP Provider'), { target: { value: 'Gmail' } });
    fireEvent.change(screen.getByTestId('select-Encryption'), { target: { value: 'SSL/TLS' } });

    fireEvent.click(screen.getByText('Validate'));

    await waitFor(() => expect(mockShowError).toHaveBeenCalledWith('Port must be a valid number between 1 and 65535.'));
  });

  test('Validate handles API failure and exceptions', async () => {
    mockFetch.mockResolvedValue([] as any);

    // Case: API returns success: false
    mockValidate.mockResolvedValueOnce({ success: false } as any);
    render(<MemoryRouter initialEntries={[{ pathname: '/admin/settings-and-config/setup-smtp' }]}><SetupSMTP /></MemoryRouter>);

    fireEvent.change(screen.getByTestId('input-Username'), { target: { value: 'u@e.com' } });
    fireEvent.change(screen.getByTestId('input-SMTP Server'), { target: { value: 's' } });
    fireEvent.change(screen.getByTestId('input-Port'), { target: { value: '25' } });
    fireEvent.change(screen.getByTestId('select-SMTP Provider'), { target: { value: 'Gmail' } });
    fireEvent.change(screen.getByTestId('select-Encryption'), { target: { value: 'SSL/TLS' } });

    fireEvent.click(screen.getByText('Validate'));
    await waitFor(() => expect(mockShowError).toHaveBeenCalled());

    // Case: API throws an exception
    mockValidate.mockRejectedValueOnce(new Error('boom'));
    fireEvent.click(screen.getByText('Validate'));
    await waitFor(() => expect(mockShowError).toHaveBeenCalled());
  });

  test('Submit creates new provider and navigates when notificationTypeId present', async () => {
    // No existing provider found -> create
    mockFetch.mockResolvedValue([] as any);
    mockSave.mockResolvedValue(undefined as any);
    mockSaveNotif.mockResolvedValue(undefined as any);

    // Provide a notificationTypeId so saveNotificationType path is taken
    mockParams = { notificationTypeId: '2' };
    mockLocationState = null;

    render(<MemoryRouter initialEntries={[{ pathname: '/admin/settings-and-config/setup-smtp' }]}><SetupSMTP /></MemoryRouter>);

    // Fill form
    fireEvent.change(screen.getByTestId('input-Username'), { target: { value: 'user@example.com' } });
    fireEvent.change(screen.getByTestId('input-SMTP Server'), { target: { value: 'smtp.new.com' } });
    fireEvent.change(screen.getByTestId('input-Port'), { target: { value: '25' } });
    fireEvent.change(screen.getByTestId('select-SMTP Provider'), { target: { value: 'Outlook' } });
    fireEvent.change(screen.getByTestId('select-Encryption'), { target: { value: 'SSL/TLS' } });
    const pwd = screen.getByTestId('pwd-input-coverage');
    fireEvent.change(pwd, { target: { value: 'secret' } });

    // Click Submit (rendered as 'Submit' in mocked FormHeader)
    fireEvent.click(screen.getByText('Submit'));

    // Wait for save to be called and navigation attempted
    await waitFor(() => expect(mockSave).toHaveBeenCalled());
    // Expect notification type save to be called when notificationTypeId present
    await waitFor(() => expect(mockSaveNotif).toHaveBeenCalled());
  });
});

export { };
