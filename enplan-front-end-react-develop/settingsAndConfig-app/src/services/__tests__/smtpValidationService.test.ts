import axios from 'axios';
import { validateSmtpConfiguration, SmtpValidationRequest } from '../smtpValidationService';
import MockAdapter from 'axios-mock-adapter';

describe('smtpValidationService', () => {
  let mockAxios: MockAdapter;
  const API_URL = process.env.REACT_APP_DATA_API_URL || 'https://localhost:3000';
  const API_PATH = '/api/notification/smtp/validate';

  beforeEach(() => {
    mockAxios = new MockAdapter(axios);
    jest.clearAllMocks();
  });

  afterEach(() => {
    mockAxios.restore();
  });

  const mockRequest: SmtpValidationRequest = {
    provider: 'Outlook',
    smtpServer: 'smtp-mail.outlook.com',
    port: 587,
    encryption: 'STARTTLS',
    username: 'test@example.com',
    password: 'password123',
    fromEmail: 'test@example.com',
  };

  it('validates SMTP configuration successfully', async () => {
    const mockResponse = {
      success: true,
      message: '',
    };

    mockAxios.onPost(`${API_URL}${API_PATH}`).reply(200, mockResponse);

    const result = await validateSmtpConfiguration(mockRequest);

    expect(result.success).toBe(true);
    expect(result.message).toBe('');
    expect(mockAxios.history.post[0].data).toContain('Outlook');
    expect(mockAxios.history.post[0].data).toContain('smtp-mail.outlook.com');
    expect(mockAxios.history.post[0].data).toContain('587');
  });

  it('handles validation failure', async () => {
    const mockResponse = {
      success: false,
      message: '',
    };

    mockAxios.onPost(`${API_URL}${API_PATH}`).reply(200, mockResponse);

    const result = await validateSmtpConfiguration(mockRequest);

    expect(result.success).toBe(false);
    expect(result.message).toBe('');
  });

  it('handles API error', async () => {
    mockAxios.onPost(`${API_URL}${API_PATH}`).reply(500, { error: 'Internal Server Error' });

    await expect(validateSmtpConfiguration(mockRequest)).rejects.toThrow();
  });

  it('sends correct request payload', async () => {
    const mockResponse = { success: true, message: '' };
    mockAxios.onPost(`${API_URL}${API_PATH}`).reply(200, mockResponse);

    await validateSmtpConfiguration(mockRequest);

    const requestData = JSON.parse(mockAxios.history.post[0].data);
    expect(requestData).toMatchObject({
      provider: 'Outlook',
      smtpServer: 'smtp-mail.outlook.com',
      port: 587,
      encryption: 'STARTTLS',
      username: 'test@example.com',
      password: 'password123',
      fromEmail: 'test@example.com',
    });
  });

  it('handles network error', async () => {
    mockAxios.onPost(`${API_URL}${API_PATH}`).networkError();

    await expect(validateSmtpConfiguration(mockRequest)).rejects.toThrow();
  });

  it('handles timeout error', async () => {
    mockAxios.onPost(`${API_URL}${API_PATH}`).timeout();

    await expect(validateSmtpConfiguration(mockRequest)).rejects.toThrow();
  });
});

