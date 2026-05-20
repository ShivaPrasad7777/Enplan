/* eslint-disable @typescript-eslint/no-var-requires */
describe('apiRequest (nifiClient-based)', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
    // Clean env keys to control module-load-time constants
    delete process.env.REACT_APP_NIFI_USERNAME;
    delete process.env.REACT_APP_NIFI_PASSWORD;
    delete process.env.NIFI_USERNAME;
    delete process.env.NIFI_PASSWORD;
  });

  it('performs authentication when /api/authenticate and sets token when provided', async () => {
    process.env.REACT_APP_NIFI_USERNAME = 'user';
    process.env.REACT_APP_NIFI_PASSWORD = 'pass';

    const setAuthTokenMock = jest.fn();
    const nifiClientMock = { request: jest.fn() };
    const fetchNiFiTokenMock = jest.fn().mockResolvedValue('token-123');

    await jest.isolateModulesAsync(async () => {
      // Ensure axios.create returns an object with interceptors used by nifiClient
      jest.doMock('axios', () => ({
        __esModule: true,
        create: () => ({
          interceptors: { request: { use: jest.fn() }, response: { use: jest.fn() } },
          defaults: { headers: { common: {} } },
          get: jest.fn(),
          request: jest.fn(),
        }),
        interceptors: { request: { use: jest.fn() }, response: { use: jest.fn() } },
      }));

      const nifiClientPath = require.resolve('../../../src/http/nifiClient');
      const nifiApiPath = require.resolve('../../../src/api/nifi');
      jest.doMock(nifiClientPath, () => ({
        __esModule: true,
        default: nifiClientMock,
        setAuthToken: setAuthTokenMock,
      }));

      jest.doMock(nifiApiPath, () => ({
        __esModule: true,
        fetchNiFiToken: fetchNiFiTokenMock,
      }));

      const { apiRequest } = require('../../../src/api/auth/apiRequest');

      const res = await apiRequest('/api/authenticate');

      expect(fetchNiFiTokenMock).toHaveBeenCalledWith('user', 'pass');
      expect(setAuthTokenMock).toHaveBeenCalledWith('token-123');
      expect(res).toEqual({ message: 'Authentication successful' });
    });
  });

  it('does not set token when credentials missing', async () => {
    const setAuthTokenMock = jest.fn();
    const nifiClientMock = { request: jest.fn() };
    const fetchNiFiTokenMock = jest.fn();

    await jest.isolateModulesAsync(async () => {
      const nifiClientPath = require.resolve('../../../src/http/nifiClient');
      const nifiApiPath = require.resolve('../../../src/api/nifi');
      jest.doMock(nifiClientPath, () => ({
        __esModule: true,
        default: nifiClientMock,
        setAuthToken: setAuthTokenMock,
      }));

      jest.doMock(nifiApiPath, () => ({
        __esModule: true,
        fetchNiFiToken: fetchNiFiTokenMock,
      }));

      const { apiRequest } = require('../../../src/api/auth/apiRequest');

      const res = await apiRequest('/api/authenticate');

      expect(fetchNiFiTokenMock).not.toHaveBeenCalled();
      expect(setAuthTokenMock).not.toHaveBeenCalled();
      expect(res).toEqual({ message: 'Authentication successful' });
    });
  });

  it('forwards method and data and strips /nifi-api prefix, returning resp.data when present', async () => {
    const setAuthTokenMock = jest.fn();
    const requestMock = jest.fn().mockResolvedValue({ data: { ok: true } });
    const nifiClientMock = { request: requestMock };

    await jest.isolateModulesAsync(async () => {
      const nifiClientPath = require.resolve('../../../src/http/nifiClient');
      const nifiApiPath = require.resolve('../../../src/api/nifi');
      jest.doMock(nifiClientPath, () => ({
        __esModule: true,
        default: nifiClientMock,
        setAuthToken: setAuthTokenMock,
      }));

      jest.doMock(nifiApiPath, () => ({
        __esModule: true,
        fetchNiFiToken: jest.fn(),
      }));

      const { apiRequest } = require('../../../src/api/auth/apiRequest');

      const payload = { a: 1 };
      const result = await apiRequest('/nifi-api/some/path', 'POST', payload);

      expect(requestMock).toHaveBeenCalledWith({ url: '/some/path', method: 'POST', data: payload });
      expect(result).toEqual({ ok: true });
    });
  });

  it('returns raw response when resp has no data property', async () => {
    const requestMock = jest.fn().mockResolvedValue({ status: 'ok' });
    const nifiClientMock = { request: requestMock };


    await jest.isolateModulesAsync(async () => {
      const nifiClientPath = require.resolve('../../../src/http/nifiClient');
      const nifiApiPath = require.resolve('../../../src/api/nifi');
      jest.doMock(nifiClientPath, () => ({
        __esModule: true,
        default: nifiClientMock,
        setAuthToken: jest.fn(),
      }));

      jest.doMock(nifiApiPath, () => ({
        __esModule: true,
        fetchNiFiToken: jest.fn(),
      }));

      const { apiRequest } = require('../../../src/api/auth/apiRequest');

      const result = await apiRequest('/plain');

      expect(result).toEqual({ status: 'ok' });
      expect(requestMock).toHaveBeenCalledWith({ url: '/plain', method: 'GET', data: undefined });
    });
  });

  it('clearAuthToken calls setAuthToken with null', async () => {
    const setAuthTokenMock = jest.fn();
    const nifiClientMock = { request: jest.fn() };

    await jest.isolateModulesAsync(async () => {
      const nifiClientPath = require.resolve('../../../src/http/nifiClient');
      const nifiApiPath = require.resolve('../../../src/api/nifi');
      jest.doMock(nifiClientPath, () => ({
        __esModule: true,
        default: nifiClientMock,
        setAuthToken: setAuthTokenMock,
      }));

      jest.doMock(nifiApiPath, () => ({
        __esModule: true,
        fetchNiFiToken: jest.fn(),
      }));

      const { clearAuthToken } = require('../../../src/api/auth/apiRequest');

      clearAuthToken();

      expect(setAuthTokenMock).toHaveBeenCalledWith(null);
    });
  });
});
