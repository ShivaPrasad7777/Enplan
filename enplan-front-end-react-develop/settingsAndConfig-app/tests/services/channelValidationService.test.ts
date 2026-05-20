import axios from 'axios';
import { validateChannelConfiguration } from '../../src/services/channelValidationService';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('channelValidationService', () => {
  const OLD_ENV = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...OLD_ENV };
  });

  afterAll(() => {
    process.env = OLD_ENV;
  });

  it('uses REACT_APP_CHANNEL_API_URL when set and returns success from response.success', async () => {
    process.env.REACT_APP_CHANNEL_API_URL = 'https://custom-api.example.com';

    const req = { provider: 'slack', webhookUrl: 'https://x' };
    const resp = { status: 200, data: { success: true, info: 'ok' } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await validateChannelConfiguration(req as any);

    expect(result.success).toBe(true);
    expect(result.data).toEqual(resp.data);
    expect(mockedAxios.post).toHaveBeenCalledTimes(1);
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://custom-api.example.com/api/channel-integration/validate/SLACK',
      req,
      expect.any(Object)
    );
  });

  it('replaces localhost port in REACT_APP_PROXY_URL and handles response.status value', async () => {
    process.env.REACT_APP_PROXY_URL = 'https://localhost:3000/proxy';

    const req = { provider: 'teams', webhookUrl: 'https://x' };
    const resp = { status: 200, data: { status: 'Ok', meta: 1 } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await validateChannelConfiguration(req as any);

    expect(result.success).toBe(true);
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://localhost:4001/proxy/api/channel-integration/validate/TEAMS',
      req,
      expect.any(Object)
    );
  });

  it('uses proxy url unchanged when it does not contain localhost and treats non-success status as failure', async () => {
    process.env.REACT_APP_PROXY_URL = 'https://proxy.company';

    const req = { provider: 'zoom', webhookUrl: 'https://x' };
    const resp = { status: 200, data: { status: 'error' } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await validateChannelConfiguration(req as any);

    expect(result.success).toBe(false);
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://proxy.company/api/channel-integration/validate/ZOOM',
      req,
      expect.any(Object)
    );
  });

  it('defaults to localhost:8099 and treats message containing failure keywords as failure', async () => {
    delete process.env.REACT_APP_CHANNEL_API_URL;
    delete process.env.REACT_APP_PROXY_URL;

    const req = { provider: 'custom', webhookUrl: 'https://x' };
    const resp = { status: 200, data: { message: 'Validation failed due to invalid token' } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await validateChannelConfiguration(req as any);

    expect(result.success).toBe(false);
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'http://localhost:8099/api/channel-integration/validate/CUSTOM',
      req,
      expect.any(Object)
    );
  });

  it('treats non-object response.data with 2xx status as success', async () => {
    process.env.REACT_APP_CHANNEL_API_URL = 'https://another.example';

    const req = { provider: 'bot', webhookUrl: 'https://x' };
    const resp = { status: 200, data: 'plain-text-response' };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await validateChannelConfiguration(req as any);

    expect(result.success).toBe(true);
    expect(result.data).toBe('plain-text-response');
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://another.example/api/channel-integration/validate/BOT',
      req,
      expect.any(Object)
    );
  });

  it("interprets response.data.status 'success' (lowercase) as success", async () => {
    process.env.REACT_APP_CHANNEL_API_URL = 'https://status.example';

    const req = { provider: 'svc', webhookUrl: 'https://x' };
    const resp = { status: 200, data: { status: 'success' } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await validateChannelConfiguration(req as any);

    expect(result.success).toBe(true);
    expect(result.data).toEqual(resp.data);
  });

  it("interprets response.data.status 'OK' (upper) as success", async () => {
    process.env.REACT_APP_CHANNEL_API_URL = 'https://status2.example';

    const req = { provider: 'svc2', webhookUrl: 'https://x' };
    const resp = { status: 200, data: { status: 'OK' } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await validateChannelConfiguration(req as any);

    expect(result.success).toBe(true);
    expect(result.data).toEqual(resp.data);
  });

  it('considers 2xx object responses with no failure keywords as success', async () => {
    process.env.REACT_APP_CHANNEL_API_URL = 'https://message.example';

    const req = { provider: 'msg', webhookUrl: 'https://x' };
    const resp = { status: 200, data: { message: 'All checks passed' } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await validateChannelConfiguration(req as any);

    expect(result.success).toBe(true);
    expect(result.data).toEqual(resp.data);
  });

  it('detects "failure" keyword in response.message as failure', async () => {
    process.env.REACT_APP_CHANNEL_API_URL = 'https://message.example';

    const req = { provider: 'fail1', webhookUrl: 'https://x' };
    const resp = { status: 200, data: { message: 'Operation reported failure in step 1' } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await validateChannelConfiguration(req as any);

    expect(result.success).toBe(false);
    expect(result.data).toEqual(resp.data);
  });

  it('detects "error" keyword in response.message as failure', async () => {
    process.env.REACT_APP_CHANNEL_API_URL = 'https://message.example';

    const req = { provider: 'err1', webhookUrl: 'https://x' };
    const resp = { status: 200, data: { message: 'An error occurred' } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await validateChannelConfiguration(req as any);

    expect(result.success).toBe(false);
    expect(result.data).toEqual(resp.data);
  });

  it('reads capitalized Message property when lower-case message is absent', async () => {
    process.env.REACT_APP_CHANNEL_API_URL = 'https://message.example';

    const req = { provider: 'cap', webhookUrl: 'https://x' };
    const resp = { status: 200, data: { Message: 'Everything OK' } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await validateChannelConfiguration(req as any);

    expect(result.success).toBe(true);
    expect(result.data).toEqual(resp.data);
  });

  it('returns false and includes error response data when axios throws', async () => {
    process.env.REACT_APP_CHANNEL_API_URL = 'https://broken.example';

    const req = { provider: 'err', webhookUrl: 'https://x' };
    const axiosError = {
      message: 'Request failed',
      response: { status: 500, statusText: 'Server Error', data: { err: 'bad' } },
    };
    mockedAxios.post.mockRejectedValueOnce(axiosError as any);

    const result = await validateChannelConfiguration(req as any);

    expect(result.success).toBe(false);
    expect(result.data).toEqual({ err: 'bad' });
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://broken.example/api/channel-integration/validate/ERR',
      req,
      expect.any(Object)
    );
  });

  it('handles missing provider gracefully (empty provider)', async () => {
    process.env.REACT_APP_CHANNEL_API_URL = 'https://custom-api.example.com';

    const req = { webhookUrl: 'https://x' } as any;
    const resp = { status: 200, data: { success: true } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await validateChannelConfiguration(req);

    expect(result.success).toBe(true);
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://custom-api.example.com/api/channel-integration/validate/',
      req,
      expect.any(Object)
    );
  });

  it('uses REACT_APP_SETTINGS_AND_CONFIG_API_URL when available (highest precedence)', async () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'https://settings-api.example.com';
    process.env.REACT_APP_CHANNEL_API_URL = 'https://should-not-use.example.com';
    process.env.REACT_APP_PROXY_URL = 'https://also-not-used.example.com';

    const req = { provider: 'priority-test', webhookUrl: 'https://x' };
    const resp = { status: 200, data: { success: true } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await validateChannelConfiguration(req as any);

    expect(result.success).toBe(true);
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://settings-api.example.com/api/channel-integration/validate/PRIORITY-TEST',
      req,
      expect.any(Object)
    );
  });

  it('detects "invalid" keyword in response.message as failure', async () => {
    process.env.REACT_APP_CHANNEL_API_URL = 'https://keyword-test.example';

    const req = { provider: 'invalid-test', webhookUrl: 'https://x' };
    const resp = { status: 200, data: { message: 'Invalid credentials provided' } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await validateChannelConfiguration(req as any);

    expect(result.success).toBe(false);
    expect(result.data).toEqual(resp.data);
  });

  it('treats response with null data as success when status is 2xx', async () => {
    process.env.REACT_APP_CHANNEL_API_URL = 'https://null-test.example';

    const req = { provider: 'null-test', webhookUrl: 'https://x' };
    const resp = { status: 200, data: null };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await validateChannelConfiguration(req as any);

    expect(result.success).toBe(true);
    expect(result.data).toBeNull();
  });

  it('handles response with empty message string as success', async () => {
    process.env.REACT_APP_CHANNEL_API_URL = 'https://empty-msg.example';

    const req = { provider: 'empty-msg', webhookUrl: 'https://x' };
    const resp = { status: 200, data: { message: '' } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await validateChannelConfiguration(req as any);

    expect(result.success).toBe(true);
    expect(result.data).toEqual(resp.data);
  });

  it('handles response with no success, status, or message fields as success for 2xx', async () => {
    process.env.REACT_APP_CHANNEL_API_URL = 'https://fallback.example';

    const req = { provider: 'fallback', webhookUrl: 'https://x' };
    const resp = { status: 200, data: { someOtherField: 'value' } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await validateChannelConfiguration(req as any);

    expect(result.success).toBe(true);
    expect(result.data).toEqual(resp.data);
  });
});
