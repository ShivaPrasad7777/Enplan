import axios from 'axios';
jest.mock('axios');
import { validateSsoConfiguration } from '../../../settingsAndConfig-app/src/services/ssoValidationService';

const mockedAxios = axios as unknown as jest.Mocked<typeof axios>;

describe('ssoValidationService', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  const baseRequest = {
    provider: 'acme',
    tenantId: 't',
    idpUrl: 'https://idp',
    authProtocol: 'SAML 2.0',
  } as any;

  test('uses REACT_APP_SETTINGS_AND_CONFIG_API_URL when provided', async () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'http://example.com';

    mockedAxios.post.mockResolvedValueOnce({ status: 200, data: { success: true, message: 'ok' } } as any);

    const res = await validateSsoConfiguration(baseRequest);

    expect(res.success).toBe(true);
    expect(res.message).toBe('ok');
    expect(mockedAxios.post).toHaveBeenCalledTimes(1);
    expect(mockedAxios.post.mock.calls[0][0]).toBe('http://example.com/api/sso/auth/validate');
  });

  test('uses REACT_APP_SETTINGS_AND_CONFIG_API_URL and replaces localhost port with 8099', async () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'https://localhost:3000';

    mockedAxios.post.mockResolvedValueOnce({ status: 200, data: { success: true, message: 'ok' } } as any);

    const res = await validateSsoConfiguration(baseRequest);

    expect(res.success).toBe(true);
    expect(mockedAxios.post).toHaveBeenCalledTimes(1);
    expect(mockedAxios.post.mock.calls[0][0]).toBe('http://localhost:8099/api/sso/auth/validate');
  });

  test('defaults to localhost:8099 when no env vars', async () => {
    delete process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
    delete process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;

    mockedAxios.post.mockResolvedValueOnce({ status: 200, data: { success: true, message: 'ok' } } as any);

    const res = await validateSsoConfiguration(baseRequest);

    expect(res.success).toBe(true);
    expect(mockedAxios.post.mock.calls[0][0]).toBe('http://localhost:8099/api/sso/auth/validate');
  });

  test('parses wrapped success with status field', async () => {
    mockedAxios.post.mockResolvedValueOnce({ status: 200, data: { status: 'Success', message: 'wrapped' } } as any);

    const res = await validateSsoConfiguration(baseRequest);

    expect(res.success).toBe(true);
    expect(res.message).toBe('wrapped');
  });

  test('parses failure when message indicates failure despite 200', async () => {
    mockedAxios.post.mockResolvedValueOnce({ status: 200, data: { message: 'Operation failed due to X' } } as any);

    const res = await validateSsoConfiguration(baseRequest);

    expect(res.success).toBe(false);
    expect(res.message).toContain('failed');
  });

  test('fallback when responseData is non-object (string) and status 200', async () => {
    mockedAxios.post.mockResolvedValueOnce({ status: 200, data: 'plain text' } as any);

    const res = await validateSsoConfiguration(baseRequest);

    expect(res.success).toBe(true);
    expect(res.message).toBe('SSO validation successful');
  });

  test('error.response with message field throws Error with responseData and status', async () => {
    const errorData = { message: 'Bad input' };
    const err: any = { response: { status: 400, statusText: 'Bad Request', data: errorData } };

    mockedAxios.post.mockRejectedValueOnce(err);

    let caught: any;
    try {
      await validateSsoConfiguration(baseRequest);
    } catch (e: any) {
      caught = e;
    }

    expect(caught).toBeDefined();
    expect(caught.message).toBe('Bad input');
    expect(caught.responseData).toBe(errorData);
    expect(caught.status).toBe(400);
  });

  test('error.response with errors array extracts messages', async () => {
    const errorData = { errors: [{ message: 'e1' }, { error: 'e2' }, { something: 'x' }] };
    const err: any = { response: { status: 422, statusText: 'Unprocessable', data: errorData } };

    mockedAxios.post.mockRejectedValueOnce(err);

    await expect(validateSsoConfiguration(baseRequest)).rejects.toMatchObject({ message: expect.stringContaining('e1') });
  });

  test('error.response with empty data stringifies data for message', async () => {
    const errorData = {};
    const err: any = { response: { status: 500, statusText: 'Internal Error', data: errorData } };

    mockedAxios.post.mockRejectedValueOnce(err);

    await expect(validateSsoConfiguration(baseRequest)).rejects.toThrow('{}');
  });

  test('error.request present throws no-response message', async () => {
    const err: any = { request: {} };

    mockedAxios.post.mockRejectedValueOnce(err);

    await expect(validateSsoConfiguration(baseRequest)).rejects.toThrow(
      'No response received from server. Please check your connection.'
    );
  });

  test('error without response or request throws setup message', async () => {
    const err = new Error('setup fail');
    mockedAxios.post.mockRejectedValueOnce(err);

    await expect(validateSsoConfiguration(baseRequest)).rejects.toThrow('setup fail');
  });

  test('uses REACT_APP_PROXY_URL as-is for non-localhost proxy', async () => {
    process.env.REACT_APP_PROXY_URL = 'https://api.server.com';

    mockedAxios.post.mockResolvedValueOnce({ status: 200, data: { success: true, message: 'ok' } } as any);

    const res = await validateSsoConfiguration(baseRequest);

    expect(res.success).toBe(true);
    expect(mockedAxios.post.mock.calls[0][0]).toBe('https://api.server.com/api/sso/auth/validate');
  });

  test('parses response.Message (capital M) and respects non-200 status', async () => {
    mockedAxios.post.mockResolvedValueOnce({ status: 201, data: { Message: 'Capital message' } } as any);

    const res = await validateSsoConfiguration(baseRequest);

    expect(res.message).toBe('Capital message');
    expect(res.success).toBe(false);
  });

  test('error.response with data null falls back to statusText fallback', async () => {
    const err: any = { response: { status: 503, statusText: 'Service Unavailable', data: null } };
    mockedAxios.post.mockRejectedValueOnce(err);

    await expect(validateSsoConfiguration(baseRequest)).rejects.toThrow('Validation failed: Service Unavailable');
  });

  test('error.response with data.error extracts that field', async () => {
    const errorData = { error: 'boom' };
    const err: any = { response: { status: 400, statusText: 'Bad', data: errorData } };
    mockedAxios.post.mockRejectedValueOnce(err);

    await expect(validateSsoConfiguration(baseRequest)).rejects.toThrow('boom');
  });
});
