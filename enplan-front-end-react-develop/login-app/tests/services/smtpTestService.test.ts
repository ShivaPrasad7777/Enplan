import axios from 'axios';
import { createSqlQueryConfig, createApiPayload } from 'commonApp/apiServiceUtils';
import { fetchSmtpConfigByEmail, sendSmtpTest, validateOtp } from '../../src/services/smtpTestService';

jest.mock('axios');

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('smtpTestService', () => {
  const ORIGINAL_ENV = process.env;
  const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

  beforeEach(() => {
    jest.clearAllMocks();
    process.env = { ...ORIGINAL_ENV };
    (createSqlQueryConfig as jest.Mock).mockReturnValue({});
    (createApiPayload as jest.Mock).mockReturnValue({});
  });

  afterAll(() => {
    process.env = ORIGINAL_ENV;
    consoleErrorSpy.mockRestore();
  });

  test('fetchSmtpConfigByEmail - returns first record from value.records', async () => {
    process.env.REACT_APP_DATA_API_URL = 'http://data.example.com';
    const firstRecord = { id: 1, provider: 'gmail' };
    const resp = { data: { data: [{ key: 'smtp_config', value: { records: [firstRecord, { id: 2 }] } }] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await fetchSmtpConfigByEmail('any@example.com');

    expect(createSqlQueryConfig).toHaveBeenCalled();
    expect(createApiPayload).toHaveBeenCalled();
    expect(mockedAxios.post).toHaveBeenCalledWith('http://data.example.com/api/v1/data/Data/ExecuteSqlQueries', expect.anything());
    expect(result).toEqual(firstRecord);
  });

  test('fetchSmtpConfigByEmail - parses csvData when records absent', async () => {
    delete process.env.REACT_APP_DATA_API_URL;
    const csv = ["'id'|'provider'|'from_email'", "'123'|'gmail'|'a@b.com'"];
    const resp = { data: { data: [{ key: 'smtp_config', value: { csvData: csv } }] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const res = await fetchSmtpConfigByEmail('x');

    expect(res).toEqual({ id: '123', provider: 'gmail', from_email: 'a@b.com' });
  });

  test('fetchSmtpConfigByEmail - falls back to root.sqlResults records', async () => {
    const resp = { data: { sqlResults: [{ records: [{ id: 'root1' }] }] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const res = await fetchSmtpConfigByEmail('x');

    expect(res).toEqual({ id: 'root1' });
  });

  test('fetchSmtpConfigByEmail - when val present but csvData length <=1 uses root.results', async () => {
    const resp = { data: { data: [{ key: 'smtp_config', value: { records: [], csvData: ["'onlyHeader'"] } }], results: [{ records: [{ id: 'fromResults' }] }] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const res = await fetchSmtpConfigByEmail('x');

    expect(res).toEqual({ id: 'fromResults' });
  });

  test('fetchSmtpConfigByEmail - falls back to root.records when present', async () => {
    const resp = { data: { records: [{ id: 'rootRecords' }] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const res = await fetchSmtpConfigByEmail('x');

    expect(res).toEqual({ id: 'rootRecords' });
  });

  test('fetchSmtpConfigByEmail - uses DATA_API_PATH when env var unset', async () => {
    delete process.env.REACT_APP_DATA_API_URL;
    const firstRecord = { id: 9 };
    const resp = { data: { data: [{ key: 'smtp_config', value: { records: [firstRecord] } }] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const result = await fetchSmtpConfigByEmail('x');

    expect(mockedAxios.post).toHaveBeenCalledWith('/api/v1/data/Data/ExecuteSqlQueries', expect.anything());
    expect(result).toEqual(firstRecord);
  });

  test('fetchSmtpConfigByEmail - csv parsing with double quotes and extra rows', async () => {
    const csv = ['"id"|"provider"|"from_email"', '"10"|"smtp"|"z@z.com"', '"extra"|"row"|"x"'];
    const resp = { data: { data: [{ key: 'smtp_config', value: { csvData: csv } }] } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const res = await fetchSmtpConfigByEmail('x');

    expect(res).toEqual({ id: '10', provider: 'smtp', from_email: 'z@z.com' });
  });

  test('fetchSmtpConfigByEmail - returns null when no data found', async () => {
    const resp = { data: {} };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const res = await fetchSmtpConfigByEmail('x');

    expect(res).toBeNull();
  });

  test('fetchSmtpConfigByEmail - returns null and logs on axios error', async () => {
    const error = new Error('network');
    mockedAxios.post.mockRejectedValueOnce(error);

    const res = await fetchSmtpConfigByEmail('x');

    expect(res).toBeNull();
    expect(consoleErrorSpy).toHaveBeenCalledWith('fetchSmtpConfigByEmail failed', error);
  });

  test('sendSmtpTest - posts to api using env with trailing slash and returns data', async () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'http://settings.example.com/';
    const resp = { data: { ok: true } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const out = await sendSmtpTest('prov', 'to@example.com');

    expect(out).toEqual(resp.data);
    expect(mockedAxios.post).toHaveBeenCalledWith('http://settings.example.com/api/notification/smtp/send-test', {}, { params: { provider: 'prov', toEmail: 'to@example.com' } });
  });

  test('sendSmtpTest - uses default apiBase when env vars not set', async () => {
    delete process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
    delete process.env.REACT_APP_API_BASE_URL;
    const resp = { data: { ok: true } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const out = await sendSmtpTest('prov', 'to@example.com');

    expect(out).toEqual(resp.data);
    expect(mockedAxios.post).toHaveBeenCalledWith('http://localhost:8099/api/notification/smtp/send-test', {}, { params: { provider: 'prov', toEmail: 'to@example.com' } });
  });

  test('sendSmtpTest - throws and logs on error without response.data', async () => {
    delete process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
    delete process.env.REACT_APP_API_BASE_URL;
    const err = new Error('simple');
    mockedAxios.post.mockRejectedValueOnce(err as any);

    await expect(sendSmtpTest('p', 't')).rejects.toThrow('simple');
    expect(consoleErrorSpy).toHaveBeenCalledWith('sendSmtpTest failed', err.message);
  });

  test('sendSmtpTest - logs primitive thrown value', async () => {
    const err: any = 'primitive error';
    mockedAxios.post.mockRejectedValueOnce(err);

    await expect(sendSmtpTest('p', 't')).rejects.toEqual(err);
    expect(consoleErrorSpy).toHaveBeenCalledWith('sendSmtpTest failed', err);
  });

  test('sendSmtpTest - throws and logs on error with response.data', async () => {
    delete process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
    process.env.REACT_APP_API_BASE_URL = 'http://api.example.com';
    const err = { response: { data: { message: 'bad' } } };
    mockedAxios.post.mockRejectedValueOnce(err as any);

    await expect(sendSmtpTest('p', 't')).rejects.toEqual(err);
    expect(consoleErrorSpy).toHaveBeenCalledWith('sendSmtpTest failed', err.response.data);
  });

  test('validateOtp - posts to validate endpoint and returns data', async () => {
    process.env.REACT_APP_API_BASE_URL = 'http://api-base.example.com/';
    const resp = { data: { validated: true } };
    mockedAxios.post.mockResolvedValueOnce(resp as any);

    const out = await validateOtp('a@b.com', '1234');

    expect(out).toEqual(resp.data);
    expect(mockedAxios.post).toHaveBeenCalledWith('http://api-base.example.com/api/notification/smtp/validate-otp', {}, { params: { email: 'a@b.com', otp: '1234' } });
  });

  test('validateOtp - throws and logs on error without response.data', async () => {
    const err = new Error('boom');
    mockedAxios.post.mockRejectedValueOnce(err as any);

    await expect(validateOtp('e', 'o')).rejects.toThrow('boom');
    expect(consoleErrorSpy).toHaveBeenCalledWith('validateOtp failed', err.message);
  });

  test('validateOtp - throws and logs on error with response.data', async () => {
    const err = { response: { data: { reason: 'badotp' } } };
    mockedAxios.post.mockRejectedValueOnce(err as any);

    await expect(validateOtp('e', 'o')).rejects.toEqual(err);
    expect(consoleErrorSpy).toHaveBeenCalledWith('validateOtp failed', err.response.data);
  });

  test('validateOtp - logs primitive thrown value', async () => {
    const err: any = 'prim';
    mockedAxios.post.mockRejectedValueOnce(err);

    await expect(validateOtp('e', 'o')).rejects.toEqual(err);
    expect(consoleErrorSpy).toHaveBeenCalledWith('validateOtp failed', err);
  });
});
