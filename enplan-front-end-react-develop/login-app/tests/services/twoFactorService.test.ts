import axios from 'axios';
import {
  checkMicrosoftAuthenticatorRegistration,
  initiateAuthenticatorSetup,
  validateTotpCode,
} from '../../src/services/twoFactorService';
import twoFactorDefault from '../../src/services/twoFactorService';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('twoFactorService', () => {
  const ORIGINAL_ENV = process.env;
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...ORIGINAL_ENV };
    mockedAxios.post.mockReset();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    // Ensure window isn't present by default to test fallback
    // delete only if present to avoid swallowing exceptions
    // @ts-ignore
    if ((global as any).window !== undefined) {
      // @ts-ignore
      delete (global as any).window;
    }
  });

  afterEach(() => {
    process.env = ORIGINAL_ENV;
    consoleErrorSpy.mockRestore();
    mockedAxios.post.mockReset();
  });

  test('uses REACT_APP_SETTINGS_AND_CONFIG_API_URL without trailing slash', async () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'https://api.example.com';
    const responseData = { hasAuthenticatorRegistered: true };
    mockedAxios.post.mockResolvedValue({ data: responseData });

    const res = await checkMicrosoftAuthenticatorRegistration('user@example.com');

    expect(res).toEqual(responseData);
    expect(mockedAxios.post).toHaveBeenCalledTimes(1);
    const [url, body, config] = mockedAxios.post.mock.calls[0];
    expect(url).toBe('https://api.example.com/api/2fa/microsoft-authenticator/check-registration');
    expect(body).toEqual({ userEmail: 'user@example.com' });
    expect(config).toMatchObject({ headers: { 'Content-Type': 'application/json' } });
  });

  test('trims trailing slash from REACT_APP_SETTINGS_AND_CONFIG_API_URL', async () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'https://api.example.com/';
    const responseData = { qrCodeImageUrl: 'data:image/png;base64,xyz' };
    mockedAxios.post.mockResolvedValue({ data: responseData });

    const res = await initiateAuthenticatorSetup('me@me.com');

    expect(res).toEqual(responseData);
    expect(mockedAxios.post).toHaveBeenCalledTimes(1);
    const [url, body] = mockedAxios.post.mock.calls[0];
    expect(url).toBe('https://api.example.com/api/2fa/authenticator/setup');
    expect(body).toEqual({ userId: 'me@me.com', userEmail: 'me@me.com' });
  });

  test('uses window.location.origin when env var is not set', async () => {
    // remove env var
    delete process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
    // provide a fake window origin
    // @ts-ignore
    (global as any).window = { location: { origin: 'https://origin.test' } };

    const responseData = { success: true };
    mockedAxios.post.mockResolvedValue({ data: responseData });

    const res = await initiateAuthenticatorSetup('alice@x.com');

    expect(res).toEqual(responseData);
    expect(mockedAxios.post).toHaveBeenCalledTimes(1);
    const [url] = mockedAxios.post.mock.calls[0];
    expect(url).toBe('https://origin.test/api/2fa/authenticator/setup');
  });

  test('falls back to localhost when no env and no window origin', async () => {
    delete process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
    // delete only if present to avoid swallowing exceptions
    // @ts-ignore
    if ((global as any).window !== undefined) {
      // @ts-ignore
      delete (global as any).window;
    }

    const responseData = { success: false };
    mockedAxios.post.mockResolvedValue({ data: responseData });

    const res = await checkMicrosoftAuthenticatorRegistration('bob@x.com');

    expect(res).toEqual(responseData);
    expect(mockedAxios.post).toHaveBeenCalledTimes(1);
    const [url] = mockedAxios.post.mock.calls[0];
    expect(url.startsWith('http://localhost:8099')).toBeTruthy();
  });

  test('validateTotpCode sends expected body and returns data', async () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'https://api.example.com';
    const responseData = { success: true, message: 'ok' };
    mockedAxios.post.mockResolvedValue({ data: responseData });

    const res = await validateTotpCode('user@ex.com', '123456');

    expect(res).toEqual(responseData);
    expect(mockedAxios.post).toHaveBeenCalledTimes(1);
    const [url, body] = mockedAxios.post.mock.calls[0];
    expect(url).toBe('https://api.example.com/api/2fa/authenticator/validate');
    expect(body).toEqual({ userId: 'user@ex.com', totpCode: '123456' });
  });

  test('returns null and logs error when axios.post throws for each function', async () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'https://api.example.com';
    const err = new Error('network failure');
    mockedAxios.post.mockRejectedValue(err);

    const r1 = await checkMicrosoftAuthenticatorRegistration('x');
    expect(r1).toBeNull();
    expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to check microsoft authenticator registration', err);

    const r2 = await initiateAuthenticatorSetup('y');
    expect(r2).toBeNull();
    expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to initiate authenticator setup', err);

    const r3 = await validateTotpCode('z', '0000');
    expect(r3).toBeNull();
    expect(consoleErrorSpy).toHaveBeenCalledWith('Failed to validate TOTP code', err);
  });

  test('handles null inputs by casting to string and still posts', async () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'https://api.example.com';
    const responseData = { ok: true };
    mockedAxios.post.mockResolvedValue({ data: responseData });

    const res = await initiateAuthenticatorSetup(null as any);
    expect(res).toEqual(responseData);
    const [, body] = mockedAxios.post.mock.calls[0];
    expect(body).toEqual({ userId: 'null', userEmail: 'null' });
  });

  test('default export exposes functions', () => {
    expect(typeof twoFactorDefault.checkMicrosoftAuthenticatorRegistration).toBe('function');
    expect(typeof twoFactorDefault.initiateAuthenticatorSetup).toBe('function');
  });

  test('returns null when axios resolves but resp is undefined or data is null', async () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'https://api.example.com';
    // resp undefined
    mockedAxios.post.mockResolvedValueOnce(undefined as any);
    const r1 = await checkMicrosoftAuthenticatorRegistration('x');
    expect(r1).toBeNull();

    // resp.data null
    mockedAxios.post.mockResolvedValueOnce({ data: null });
    const r2 = await initiateAuthenticatorSetup('y');
    expect(r2).toBeNull();
  });

  test('falls back to localhost when window exists but has no location or origin', async () => {
    delete process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
    // @ts-ignore
    (global as any).window = {};

    mockedAxios.post.mockResolvedValue({ data: { foo: 'bar' } });
    const res = await checkMicrosoftAuthenticatorRegistration('no-location');
    expect(res).toEqual({ foo: 'bar' });
    const [url] = mockedAxios.post.mock.calls[mockedAxios.post.mock.calls.length - 1];
    expect(url.startsWith('http://localhost:8099')).toBeTruthy();
  });

  test('validateTotpCode handles null totpCode by casting to string', async () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'https://api.example.com';
    mockedAxios.post.mockResolvedValue({ data: { success: true } });

    const res = await validateTotpCode('a@b.com', null as any);
    expect(res).toEqual({ success: true });
    const [, body] = mockedAxios.post.mock.calls[mockedAxios.post.mock.calls.length - 1];
    expect(body).toEqual({ userId: 'a@b.com', totpCode: 'null' });
  });
});
