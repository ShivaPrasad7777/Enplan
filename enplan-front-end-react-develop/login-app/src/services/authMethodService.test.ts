import axios from 'axios';
import * as service from './authMethodService';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('authMethodService', () => {
  const ORIGINAL_ENV = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...ORIGINAL_ENV };
    mockedAxios.post.mockReset();
  });

  afterEach(() => {
    process.env = ORIGINAL_ENV;
    jest.restoreAllMocks();
  });

  test('uses default DATA_API_PATH when REACT_APP_DATA_API_URL is not set', async () => {
    process.env.REACT_APP_DATA_API_URL = '';
    mockedAxios.post.mockResolvedValue({ data: { sqlResults: [{ records: [] }] } });

    const res = await service.fetchAuthenticationMethodMaster();

    expect(mockedAxios.post).toHaveBeenCalledWith('/api/v1/data/Data/ExecuteSqlQueries', expect.any(Object));
    expect(res).toBeNull();
  });

  test('uses REACT_APP_DATA_API_URL value when set', async () => {
    process.env.REACT_APP_DATA_API_URL = 'http://example.com';
    mockedAxios.post.mockResolvedValue({ data: { sqlResults: [{ records: [] }] } });

    await service.fetchAuthenticationMethodMaster();

    expect(mockedAxios.post).toHaveBeenCalledWith('http://example.com/api/v1/data/Data/ExecuteSqlQueries', expect.any(Object));
  });

  test('returns records when response contains data[].value.records', async () => {
    const records = [{ id: 1, method_name: 'Authenticator App', is_active: true, is_enable: true }];
    const resp = { data: { data: [{ key: 'authentication_method_master', value: { records } }] } };
    mockedAxios.post.mockResolvedValue(resp);

    const out = await service.fetchAuthenticationMethodMaster();

    expect(out).toEqual(records);
  });

  test('parses csvData into records', async () => {
    const csv = ["'id'|'method_name'|'is_active'|'is_enable'", "'1'|'Authenticator App'|'t'|'1'", "'2'|'Other'|'f'|'0'"];
    const resp = { data: { data: [{ key: 'authentication_method_master', value: { csvData: csv } }] } };
    mockedAxios.post.mockResolvedValue(resp);

    const out = await service.fetchAuthenticationMethodMaster();

    expect(Array.isArray(out)).toBe(true);
    expect(out && out.length).toBe(2);
    expect(out && out[0].method_name).toBe('Authenticator App');
  });

  test('returns root.sqlResults[0].records when present', async () => {
    const records = [{ id: 3, method_name: 'Authenticator App' }];
    const resp = { data: { sqlResults: [{ records }] } };
    mockedAxios.post.mockResolvedValue(resp);

    const out = await service.fetchAuthenticationMethodMaster();

    expect(out).toEqual(records);
  });

  test('returns root.results[0].records when present', async () => {
    const records = [{ id: 4, method_name: 'Authenticator App' }];
    const resp = { data: { results: [{ records }] } };
    mockedAxios.post.mockResolvedValue(resp);

    const out = await service.fetchAuthenticationMethodMaster();

    expect(out).toEqual(records);
  });

  test('returns root.records when present', async () => {
    const records = [{ id: 5, method_name: 'Authenticator App' }];
    const resp = { data: { records } };
    mockedAxios.post.mockResolvedValue(resp);

    const out = await service.fetchAuthenticationMethodMaster();

    expect(out).toEqual(records);
  });

  test('handles axios error and returns null', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    mockedAxios.post.mockRejectedValue(new Error('fail'));

    const out = await service.fetchAuthenticationMethodMaster();

    expect(out).toBeNull();
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  describe('isAuthenticatorAppEnabled', () => {
    test('returns false when fetch returns null', async () => {
      jest.spyOn(service, 'fetchAuthenticationMethodMaster').mockResolvedValue(null);
      const out = await service.isAuthenticatorAppEnabled();
      expect(out).toBe(false);
    });

    test('returns false when no Authenticator App record', async () => {
      jest.spyOn(service, 'fetchAuthenticationMethodMaster').mockResolvedValue([{ method_name: 'Other' } as any]);
      const out = await service.isAuthenticatorAppEnabled();
      expect(out).toBe(false);
    });

    test('handles boolean/numeric/string variations for is_active/is_enable', async () => {
      const cases: Array<any> = [
        [{ method_name: 'Authenticator App', is_active: true, is_enable: true }],
        [{ method_name: 'Authenticator App', is_active: 1, is_enable: 1 }],
        [{ method_name: 'Authenticator App', is_active: 'true', is_enable: 't' }],
        [{ method_name: 'Authenticator App', is_active: '1', is_enable: '1' }],
      ];

      for (const c of cases) {
        jest.spyOn(service, 'fetchAuthenticationMethodMaster').mockResolvedValue(c as any);
        // eslint-disable-next-line no-await-in-loop
        expect(await service.isAuthenticatorAppEnabled()).toBe(true);
      }
    });

    test('returns false for falsey active/enable values', async () => {
      const cases: Array<any> = [
        [{ method_name: 'Authenticator App', is_active: 0, is_enable: 1 }],
        [{ method_name: 'Authenticator App', is_active: 'false', is_enable: '0' }],
        [{ method_name: 'Authenticator App', is_active: false, is_enable: false }],
      ];

      for (const c of cases) {
        jest.spyOn(service, 'fetchAuthenticationMethodMaster').mockResolvedValue(c as any);
        // eslint-disable-next-line no-await-in-loop
        expect(await service.isAuthenticatorAppEnabled()).toBe(false);
      }
    });

    test('handles unexpected value types and falls back to Boolean()', async () => {
      const record = { method_name: 'Authenticator App', is_active: { foo: 'bar' }, is_enable: { foo: 'bar' } } as any;
      jest.spyOn(service, 'fetchAuthenticationMethodMaster').mockResolvedValue([record]);
      const out = await service.isAuthenticatorAppEnabled();
      expect(out).toBe(true);
    });

    test('logs and returns false on exception', async () => {
      const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
      jest.spyOn(service, 'fetchAuthenticationMethodMaster').mockRejectedValue(new Error('oops'));
      const out = await service.isAuthenticatorAppEnabled();
      expect(out).toBe(false);
      expect(spy).toHaveBeenCalled();
      spy.mockRestore();
    });
  });
});
