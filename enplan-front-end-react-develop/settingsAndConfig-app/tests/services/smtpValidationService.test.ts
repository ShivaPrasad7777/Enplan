import axios from 'axios';

import {
  validateSmtpConfiguration,
  SmtpValidationRequest,
} from '../../src/services/smtpValidationService';

jest.mock('axios');

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('smtpValidationService', () => {
  const baseRequest: SmtpValidationRequest = {
    provider: 'test',
    smtpServer: 'smtp.test.local',
    port: 25,
    encryption: 'none',
    username: 'u',
    password: 'p',
    fromEmail: 'a@test.local',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    delete process.env.REACT_APP_SMTP_API_URL;
    delete process.env.REACT_APP_PROXY_URL;
    delete process.env.NODE_ENV;
  });

  it('uses REACT_APP_SMTP_API_URL when set and parses response.success=true', async () => {
    process.env.REACT_APP_SMTP_API_URL = 'https://smtp.example.com';

    mockedAxios.post.mockResolvedValueOnce({
      status: 200,
      data: { success: true },
    });

    const res = await validateSmtpConfiguration(baseRequest);

    expect(mockedAxios.post).toHaveBeenCalledTimes(1);
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://smtp.example.com/api/notification/smtp/validate',
      baseRequest,
      expect.any(Object)
    );

    expect(res.success).toBe(true);
  });

  it('uses REACT_APP_PROXY_URL and replaces localhost port, handles status "Success"', async () => {
    process.env.REACT_APP_PROXY_URL = 'https://localhost:3000';

    mockedAxios.post.mockResolvedValueOnce({
      status: 200,
      data: { status: 'Success' },
    });

    const res = await validateSmtpConfiguration(baseRequest);

    expect(mockedAxios.post).toHaveBeenCalledWith(
      'http://localhost:8099/api/notification/smtp/validate',
      baseRequest,
      expect.any(Object)
    );

    expect(res.success).toBe(true);
  });

  it('uses REACT_APP_PROXY_URL (non-localhost) and parses message without failure keywords as success', async () => {
    process.env.REACT_APP_PROXY_URL = 'https://proxy.example.com';

    mockedAxios.post.mockResolvedValueOnce({
      status: 200,
      data: { message: 'All OK' },
    });

    const res = await validateSmtpConfiguration(baseRequest);

    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://proxy.example.com/api/notification/smtp/validate',
      baseRequest,
      expect.any(Object)
    );

    expect(res.success).toBe(true);
  });

  it('returns failure when message contains failure keywords', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      status: 200,
      data: { message: 'Connection failed: authentication error' },
    });

    const res = await validateSmtpConfiguration(baseRequest);

    expect(res.success).toBe(false);
  });

  it('handles response.data as non-object (string) and status 200 as success', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      status: 200,
      data: 'OK',
    });

    const res = await validateSmtpConfiguration(baseRequest);

    expect(res.success).toBe(true);
  });

  it('parses explicit success:false from response.data', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      status: 200,
      data: { success: false },
    });

    const res = await validateSmtpConfiguration(baseRequest);

    expect(res.success).toBe(false);
  });

  it('handles lowercase status "success"', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      status: 200,
      data: { status: 'success' },
    });

    const res = await validateSmtpConfiguration(baseRequest);

    expect(res.success).toBe(true);
  });

  it('reads capitalized Message and detects failure keyword', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      status: 200,
      data: { Message: 'There was a failure connecting' },
    });

    const res = await validateSmtpConfiguration(baseRequest);

    expect(res.success).toBe(false);
  });

  it('detects "invalid" keyword in message as failure', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      status: 200,
      data: { message: 'Invalid credentials provided' },
    });

    const res = await validateSmtpConfiguration(baseRequest);

    expect(res.success).toBe(false);
  });

  it('object response with non-2xx status remains failure', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      status: 400,
      data: {},
    });

    const res = await validateSmtpConfiguration(baseRequest);

    expect(res.success).toBe(false);
  });

  it('detects "error" keyword alone as failure', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      status: 200,
      data: { message: 'an unknown error occurred' },
    });

    const res = await validateSmtpConfiguration(baseRequest);

    expect(res.success).toBe(false);
  });

  it('object response without message/status and 2xx status is success', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      status: 200,
      data: { other: 'value' },
    });

    const res = await validateSmtpConfiguration(baseRequest);

    expect(res.success).toBe(true);
  });

  it('returns failure when axios.post throws an error', async () => {
    const err = new Error('network failure') as any;
    err.response = { status: 500, statusText: 'Internal Server Error', data: { msg: 'boom' } };

    mockedAxios.post.mockRejectedValueOnce(err);

    const res = await validateSmtpConfiguration(baseRequest);

    expect(res.success).toBe(false);
  });
});
