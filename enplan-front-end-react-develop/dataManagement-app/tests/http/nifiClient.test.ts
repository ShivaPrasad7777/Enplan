/* eslint-disable @typescript-eslint/no-explicit-any */
import { jest } from '@jest/globals';

// We'll reset modules per test and create mocks so the module under test
// (which builds axios client at import time) picks up our mocked axios.

const setupMocksAndImport = (axiosMockOverrides: any = {}, csrfMockOverrides: any = {}) => {
  jest.resetModules();

  // Default axios mock structure: a created client and top-level axios
  const clientInterceptors: any = { request: { use: jest.fn() }, response: { use: jest.fn() } };
  const clientMock: any = {
    defaults: { headers: { common: {} } },
    interceptors: clientInterceptors,
    get: jest.fn(),
    request: jest.fn(),
  };

  const globalInterceptors: any = { request: { use: jest.fn() }, response: { use: jest.fn() } };

  const axiosMock: any = {
    create: jest.fn(() => clientMock),
    request: jest.fn(),
    interceptors: globalInterceptors,
    // allow overrides for specific tests
    ...axiosMockOverrides,
  };

  // Provide a csrf mock with spies / controllable functions
  const defaultCsrfMock = {
    CSRF_COOKIE_NAME: 'CSRF-TOKEN',
    CSRF_HEADER_NAME: 'X-CSRF-HEADER',
    X_REQUESTED_BY: 'UnitTest',
    getCsrf: jest.fn(() => null),
    setCsrf: jest.fn(),
    readCookie: jest.fn(() => null),
    readCsrfFromHeaders: jest.fn(() => null),
  };
  const csrfMock = { ...defaultCsrfMock, ...csrfMockOverrides };

  // Apply mocks
  jest.doMock('axios', () => axiosMock);
  jest.doMock('../../src/http/csrf', () => csrfMock);

  // Import module under test after mocks are in place
  const nifi = require('../../src/http/nifiClient') as any;

  return { nifi, axiosMock, clientMock, clientInterceptors, globalInterceptors, csrfMock };
};

describe('nifiClient.ts behavior', () => {
  test('setAuthToken sets and removes Authorization header on client.defaults', () => {
    const { nifi, clientMock } = setupMocksAndImport();
    const { setAuthToken, default: client } = nifi;

    // Set token
    setAuthToken('abc123');
    expect(client.defaults.headers.common['Authorization']).toBe('Bearer abc123');

    // Remove token
    setAuthToken(null);
    expect(client.defaults.headers.common['Authorization']).toBeUndefined();

    // Ensure exported client === created client
    expect(client).toBe(clientMock);
  });

  test('request interceptor adds X-Requested-By and CSRF headers for unsafe methods when CSRF present', async () => {
    const { nifi, clientMock, csrfMock } = setupMocksAndImport({}, { getCsrf: jest.fn(() => 'tok-1') });
    const { default: client } = nifi;

    // capture the registered request interceptor
    const regReq = client.interceptors.request.use.mock.calls[0][0];

    const cfg: any = { method: 'POST' };
    const out = regReq(cfg);

    expect(out).toBe(cfg);
    expect(cfg.headers).toBeDefined();
    expect(cfg.headers['X-Requested-By']).toBe('UnitTest');
    expect(cfg.headers['X-CSRF-HEADER']).toBe('tok-1');
    expect(cfg.headers['X-Request-Token']).toBe('tok-1');
    expect(cfg.headers['csrf-token']).toBe('tok-1');
  });

  test('request interceptor does nothing for safe methods', () => {
    const { nifi, clientMock, csrfMock } = setupMocksAndImport();
    const { default: client } = nifi;

    const regReq = client.interceptors.request.use.mock.calls[0][0];
    const cfg: any = { method: 'get' };
    const out = regReq(cfg);
    expect(out).toBe(cfg);
    expect(cfg.headers).toBeUndefined();
  });

  test('setCsrfHeaders does not set headers when getCsrf returns null', () => {
    const { nifi, clientMock, csrfMock } = setupMocksAndImport();
    const { default: client } = nifi;
    const regReq = client.interceptors.request.use.mock.calls[0][0];

    const cfg: any = { method: 'PUT', headers: {} };
    regReq(cfg);
    // since getCsrf returns null by default, no CSRF headers
    expect(cfg.headers['X-CSRF-HEADER']).toBeUndefined();
  });

  test('response interceptor tries warmup and retries when 403 and unsafe and no csrf', async () => {
    // Setup csrf mock so initial getCsrf returns null, but warmup will set CSRF via readCsrfFromHeaders
    const readCsrfFromHeaders = jest.fn(() => 'fresh-token');
    const setCsrf = jest.fn();
    const getCsrf = jest.fn().mockReturnValueOnce(null).mockReturnValue('fresh-token');

    const { nifi, clientMock, csrfMock, axiosMock } = setupMocksAndImport({}, { readCsrfFromHeaders, setCsrf, getCsrf });
    const { default: client } = nifi;

    // Make client.get (used by warmupCurrentUser) return a response with headers
    client.get.mockResolvedValue({ headers: { some: 'header' } });
    // Make client.request (used by retry) succeed
    client.request.mockResolvedValue({ data: 'retried' });

    const regRes = client.interceptors.response.use.mock.calls[0][1];

    // Error object shape similar to axios
    const error: any = { config: { method: 'post', headers: {} }, response: { status: 403 } };

    const res = await regRes(error);
    expect(res).toEqual({ data: 'retried' });

    // warmupCurrentUser should have been called (client.get used), and setCsrf used via readCsrfFromHeaders
    expect(client.get).toHaveBeenCalledWith('/flow/current-user', { withCredentials: true });
    expect(readCsrfFromHeaders).toHaveBeenCalled();
    // client.request retried with orig config
    expect(client.request).toHaveBeenCalled();
  });

  test('response interceptor rejects when warmup throws', async () => {
    const readCsrfFromHeaders = jest.fn(() => { throw new Error('boom'); });
    const setCsrf = jest.fn();
    const getCsrf = jest.fn(() => null);

    const { nifi, clientMock, csrfMock } = setupMocksAndImport({}, { readCsrfFromHeaders, setCsrf, getCsrf });
    const { default: client } = nifi;

    client.get.mockRejectedValue(new Error('network')); // warmup will throw
    const regRes = client.interceptors.response.use.mock.calls[0][1];

    const error: any = { config: { method: 'post', headers: {} }, response: { status: 403 } };

    await expect(regRes(error)).rejects.toThrow();
  });

  test('attachGlobalAxiosHandlers registers global interceptors and retries via axios.request', async () => {
    const axiosRequest = jest.fn().mockResolvedValue({ data: 'global-retried' });
    const readCsrfFromHeaders = jest.fn(() => 'global-token');
    const setCsrf = jest.fn();
    const getCsrf = jest.fn(() => 'global-token');

    const { nifi, axiosMock, clientMock } = setupMocksAndImport({ request: axiosRequest }, { readCsrfFromHeaders, setCsrf, getCsrf });
    const { attachGlobalAxiosHandlers } = nifi;

    // call to register global handlers
    attachGlobalAxiosHandlers();

    // ensure warmup's client.get resolves with headers so readCsrfFromHeaders runs
    clientMock.get.mockResolvedValue({ headers: {} });

    // There should be a global request interceptor registered
    expect(axiosMock.interceptors.request.use).toHaveBeenCalled();
    expect(axiosMock.interceptors.response.use).toHaveBeenCalled();

    // capture the registered global response error handler
    const globalResHandler = axiosMock.interceptors.response.use.mock.calls[0][1];

    // create an error for a /nifi-api POST request
    const error: any = { config: { method: 'post', url: '/nifi-api/some', headers: {} }, response: { status: 403 } };

    const res = await globalResHandler(error);
    expect(res).toEqual({ data: 'global-retried' });
    expect(axiosRequest).toHaveBeenCalled();
  });

  test('global handler rejects when url does not include /nifi-api', async () => {
    const axiosRequest = jest.fn().mockResolvedValue({ data: 'global-retried' });
    const readCsrfFromHeaders = jest.fn(() => 'global-token');
    const setCsrf = jest.fn();
    const getCsrf = jest.fn(() => 'global-token');

    const { nifi, axiosMock, clientMock } = setupMocksAndImport({ request: axiosRequest }, { readCsrfFromHeaders, setCsrf, getCsrf });
    const { attachGlobalAxiosHandlers } = nifi;
    attachGlobalAxiosHandlers();
    clientMock.get.mockResolvedValue({ headers: {} });

    const globalResHandler = axiosMock.interceptors.response.use.mock.calls[0][1];
    const error: any = { config: { method: 'post', url: '/other', headers: {} }, response: { status: 403 } };
    await expect(globalResHandler(error)).rejects.toBeInstanceOf(Error);
  });

  test('global handler rejects when orig._nifi_retry is true (skip retry)', async () => {
    const axiosRequest = jest.fn();
    const readCsrfFromHeaders = jest.fn(() => 'global-token');
    const setCsrf = jest.fn();
    const getCsrf = jest.fn(() => 'global-token');

    const { nifi, axiosMock, clientMock } = setupMocksAndImport({ request: axiosRequest }, { readCsrfFromHeaders, setCsrf, getCsrf });
    const { attachGlobalAxiosHandlers } = nifi;
    attachGlobalAxiosHandlers();
    clientMock.get.mockResolvedValue({ headers: {} });

    const globalResHandler = axiosMock.interceptors.response.use.mock.calls[0][1];
    const error: any = { config: { method: 'post', url: '/nifi-api/ok', headers: {}, _nifi_retry: true }, response: { status: 403 } };
    await expect(globalResHandler(error)).rejects.toBeInstanceOf(Error);
  });

  test('global handler inner try catch path when warmup throws', async () => {
    const axiosRequest = jest.fn();
    const readCsrfFromHeaders = jest.fn(() => { throw new Error('boom'); });
    const setCsrf = jest.fn();
    const getCsrf = jest.fn(() => null);

    const { nifi, axiosMock, clientMock } = setupMocksAndImport({ request: axiosRequest }, { readCsrfFromHeaders, setCsrf, getCsrf });
    const { attachGlobalAxiosHandlers } = nifi;
    attachGlobalAxiosHandlers();
    clientMock.get.mockRejectedValue(new Error('network'));

    const globalResHandler = axiosMock.interceptors.response.use.mock.calls[0][1];
    const error: any = { config: { method: 'post', url: '/nifi-api/fail', headers: {} }, response: { status: 403 } };
    await expect(globalResHandler(error)).rejects.toBeInstanceOf(Error);
  });

  test('global request interceptor adds headers for /nifi-api unsafe methods', () => {
    const axiosRequest = jest.fn();
    const readCsrfFromHeaders = jest.fn(() => 'global-token');
    const setCsrf = jest.fn();
    const getCsrf = jest.fn(() => 'global-token');

    const { nifi, axiosMock } = setupMocksAndImport({ request: axiosRequest }, { readCsrfFromHeaders, setCsrf, getCsrf });
    const { attachGlobalAxiosHandlers } = nifi;
    attachGlobalAxiosHandlers();

    // capture global request interceptor
    const globalReq = axiosMock.interceptors.request.use.mock.calls[0][0];
    const cfg: any = { url: '/nifi-api/thing', method: 'POST', headers: {} };
    const out = globalReq(cfg);
    expect(out).toBe(cfg);
    expect(cfg.headers['X-Requested-By']).toBe('UnitTest');
    expect(cfg.headers['X-CSRF-HEADER']).toBe('global-token');
  });

  test('global request interceptor ignores urls not containing /nifi-api', () => {
    const axiosRequest = jest.fn();
    const readCsrfFromHeaders = jest.fn(() => null);
    const setCsrf = jest.fn();
    const getCsrf = jest.fn(() => null);

    const { nifi, axiosMock } = setupMocksAndImport({ request: axiosRequest }, { readCsrfFromHeaders, setCsrf, getCsrf });
    const { attachGlobalAxiosHandlers } = nifi;
    attachGlobalAxiosHandlers();

    const globalReq = axiosMock.interceptors.request.use.mock.calls[0][0];
    const cfg: any = { url: '/not-nifi', method: 'POST' };
    const out = globalReq(cfg);
    expect(out).toBe(cfg);
    expect(cfg.headers).toBeUndefined();
  });

  test('global response inner catch executed when property access throws', async () => {
    const axiosRequest = jest.fn();
    const readCsrfFromHeaders = jest.fn(() => 'global-token');
    const setCsrf = jest.fn();
    const getCsrf = jest.fn(() => 'global-token');

    const { nifi, axiosMock } = setupMocksAndImport({ request: axiosRequest }, { readCsrfFromHeaders, setCsrf, getCsrf });
    const { attachGlobalAxiosHandlers } = nifi;
    attachGlobalAxiosHandlers();

    const globalResHandler = axiosMock.interceptors.response.use.mock.calls[0][1];
    // create an object whose url getter throws to force inner try to throw
    const orig: any = {};
    Object.defineProperty(orig, 'url', { get: () => { throw new Error('boom'); } });
    orig.method = 'post';
    const error: any = { config: orig, response: { status: 403 } };
    await expect(globalResHandler(error)).rejects.toBeInstanceOf(Error);
  });

  test('warmupCurrentUser uses cookie when present and calls setCsrf', async () => {
    const { nifi, axiosMock, clientMock, csrfMock } = setupMocksAndImport({}, { readCookie: jest.fn(() => 'cookie-val'), setCsrf: jest.fn(), readCsrfFromHeaders: jest.fn(() => null) });
    const { warmupCurrentUser } = nifi;
    clientMock.get.mockResolvedValue({ headers: {} });
    await warmupCurrentUser();
    expect(csrfMock.setCsrf).toHaveBeenCalledWith('cookie-val');
  });

  test('global request interceptor catch block executed when getter throws', () => {
    const axiosRequest = jest.fn();
    const readCsrfFromHeaders = jest.fn(() => null);
    const setCsrf = jest.fn();
    const getCsrf = jest.fn(() => null);

    const { nifi, axiosMock } = setupMocksAndImport({ request: axiosRequest }, { readCsrfFromHeaders, setCsrf, getCsrf });
    const { attachGlobalAxiosHandlers } = nifi;
    attachGlobalAxiosHandlers();

    const globalReq = axiosMock.interceptors.request.use.mock.calls[0][0];
    const cfg: any = {};
    Object.defineProperty(cfg, 'url', { get: () => { throw new Error('boom'); } });
    cfg.method = 'post';
    // should not throw, catch block swallows error and returns cfg
    expect(globalReq(cfg)).toBe(cfg);
  });

  test('tryWarmupAndRetry catch branch executed when getCsrf throws (global path)', async () => {
    const axiosRequest = jest.fn();
    const readCsrfFromHeaders = jest.fn(() => 'token');
    const setCsrf = jest.fn();
    const getCsrf = jest.fn(() => { throw new Error('boom'); });

    const { nifi, axiosMock, clientMock } = setupMocksAndImport({ request: axiosRequest }, { readCsrfFromHeaders, setCsrf, getCsrf });
    const { attachGlobalAxiosHandlers } = nifi;
    attachGlobalAxiosHandlers();
    clientMock.get.mockResolvedValue({ headers: {} });

    const globalResHandler = axiosMock.interceptors.response.use.mock.calls[0][1];
    const error: any = { config: { method: 'post', url: '/nifi-api/x', headers: {} }, response: { status: 403 } };
    await expect(globalResHandler(error)).rejects.toBeInstanceOf(Error);
  });

  test('module uses window.location.origin when window is defined (baseURL branch)', () => {
    // set a fake window before importing
    // ensure global.window is defined for this import
    (global as any).window = { location: { origin: 'http://example.com' } };
    const { nifi, axiosMock } = setupMocksAndImport();
    // axios.create should have been called with baseURL including origin
    const args = axiosMock.create.mock.calls[0][0];
    expect(args.baseURL).toBe(`${(global as any).window.location.origin}/nifi-api`);
    // clean up
    delete (global as any).window;
  });

  test('client response interceptor rejects immediately when getCsrf returns token', async () => {
    const getCsrf = jest.fn(() => 'present');
    const { nifi, clientMock } = setupMocksAndImport({}, { getCsrf });
    const { default: client } = nifi;
    const regRes = client.interceptors.response.use.mock.calls[0][1];
    const error: any = { config: { method: 'POST' }, response: { status: 403 } };
    await expect(regRes(error)).rejects.toBeInstanceOf(Error);
    expect(clientMock.request).not.toHaveBeenCalled();
  });

  test('client request interceptor treats undefined method as safe (no headers added)', () => {
    const { nifi, clientMock } = setupMocksAndImport();
    const { default: client } = nifi;
    const regReq = client.interceptors.request.use.mock.calls[0][0];
    const cfg: any = {}; // method undefined
    const out = regReq(cfg);
    expect(out).toBe(cfg);
    expect(cfg.headers).toBeUndefined();
  });

  test('global request interceptor with undefined method leaves headers object but does not add CSRF headers', () => {
    const { nifi, axiosMock } = setupMocksAndImport();
    const { attachGlobalAxiosHandlers } = nifi;
    attachGlobalAxiosHandlers();
    const globalReq = axiosMock.interceptors.request.use.mock.calls[0][0];
    const cfg: any = { url: '/nifi-api/x' }; // method undefined -> treated as get
    const out = globalReq(cfg);
    expect(out).toBe(cfg);
    // headers object should exist but no CSRF header because method treated as safe
    expect(cfg.headers).toBeDefined();
    expect(cfg.headers['X-CSRF-HEADER']).toBeUndefined();
  });

  test('client response success handler returns value unchanged', () => {
    const { nifi } = setupMocksAndImport();
    const { default: client } = nifi;
    const success = client.interceptors.response.use.mock.calls[0][0];
    const obj = { ok: true };
    expect(success(obj)).toBe(obj);
  });

  test('global response success handler returns value unchanged', () => {
    const { nifi, axiosMock } = setupMocksAndImport();
    const { attachGlobalAxiosHandlers } = nifi;
    attachGlobalAxiosHandlers();
    const success = axiosMock.interceptors.response.use.mock.calls[0][0];
    const obj = { ok: true };
    expect(success(obj)).toBe(obj);
  });

  test('global request success handler returns config unchanged', () => {
    const { nifi, axiosMock } = setupMocksAndImport();
    const { attachGlobalAxiosHandlers } = nifi;
    attachGlobalAxiosHandlers();
    const success = axiosMock.interceptors.request.use.mock.calls[0][0];
    const cfg = { url: '/x' };
    expect(success(cfg)).toBe(cfg);
  });

  test('ensureXRequestedBy does not overwrite existing header', () => {
    const { nifi, axiosMock, clientMock } = setupMocksAndImport();
    const { default: client } = nifi;
    const regReq = client.interceptors.request.use.mock.calls[0][0];
    const cfg: any = { method: 'POST', headers: { 'X-Requested-By': 'Existing' } };
    const out = regReq(cfg);
    expect(out.headers['X-Requested-By']).toBe('Existing');
  });

  test('setCsrfHeaders preserves existing X-Request-Token and csrf-token', () => {
    const { nifi, clientMock } = setupMocksAndImport({}, { getCsrf: jest.fn(() => 'abc-token') });
    const { default: client } = nifi;
    const regReq = client.interceptors.request.use.mock.calls[0][0];
    const cfg: any = { method: 'POST', headers: { 'X-Request-Token': 'keep', 'csrf-token': 'keep2' } };
    const out = regReq(cfg);
    expect(out.headers['X-CSRF-HEADER']).toBe('abc-token');
    expect(out.headers['X-Request-Token']).toBe('keep');
    expect(out.headers['csrf-token']).toBe('keep2');
  });

  test('client response interceptor rejects when error is undefined or missing properties', async () => {
    const { nifi } = setupMocksAndImport();
    const { default: client } = nifi;
    const regRes = client.interceptors.response.use.mock.calls[0][1];
    // call with undefined
    await expect(regRes(undefined)).rejects.toBeInstanceOf(Error);

    // call with empty object (no config/response)
    await expect(regRes({})).rejects.toBeInstanceOf(Error);
  });

  test('response interceptor handles orig without headers by creating headers and retrying', async () => {
    const readCsrfFromHeaders = jest.fn(() => 'fresh-token');
    const setCsrf = jest.fn();
    const getCsrf = jest.fn().mockReturnValueOnce(null).mockReturnValue('fresh-token');

    const { nifi, clientMock } = setupMocksAndImport({}, { readCsrfFromHeaders, setCsrf, getCsrf });
    const { default: client } = nifi;

    clientMock.get.mockResolvedValue({ headers: {} });
    clientMock.request.mockResolvedValue({ data: 'retried-2' });

    const regRes = client.interceptors.response.use.mock.calls[0][1];
    const error: any = { config: { method: 'post' }, response: { status: 403 } };

    const res = await regRes(error);
    expect(res).toEqual({ data: 'retried-2' });
    // ensure client.request retried
    expect(clientMock.request).toHaveBeenCalled();
  });

  test('global response handler rejects when called with undefined error', async () => {
    const axiosRequest = jest.fn();
    const readCsrfFromHeaders = jest.fn(() => null);
    const setCsrf = jest.fn();
    const getCsrf = jest.fn(() => null);

    const { nifi, axiosMock } = setupMocksAndImport({ request: axiosRequest }, { readCsrfFromHeaders, setCsrf, getCsrf });
    const { attachGlobalAxiosHandlers } = nifi;
    attachGlobalAxiosHandlers();

    const globalResHandler = axiosMock.interceptors.response.use.mock.calls[0][1];
    await expect(globalResHandler(undefined)).rejects.toBeInstanceOf(Error);
  });

  test('response interceptor rejects with non-Error warmup rejection (string)', async () => {
    const readCsrfFromHeaders = jest.fn(() => null);
    const setCsrf = jest.fn();
    const getCsrf = jest.fn(() => null);

    const { nifi, clientMock } = setupMocksAndImport({}, { readCsrfFromHeaders, setCsrf, getCsrf });
    const { default: client } = nifi;

    // warmup rejects with a primitive value (string)
    clientMock.get.mockRejectedValue('oops');

    const regRes = client.interceptors.response.use.mock.calls[0][1];
    const error: any = { config: { method: 'post', headers: {} }, response: { status: 403 } };
    await expect(regRes(error)).rejects.toBeInstanceOf(Error);
  });

  test('global handler inner catch rejects with non-Error warmup rejection (string)', async () => {
    const axiosRequest = jest.fn();
    const readCsrfFromHeaders = jest.fn(() => null);
    const setCsrf = jest.fn();
    const getCsrf = jest.fn(() => null);

    const { nifi, axiosMock, clientMock } = setupMocksAndImport({ request: axiosRequest }, { readCsrfFromHeaders, setCsrf, getCsrf });
    const { attachGlobalAxiosHandlers } = nifi;
    attachGlobalAxiosHandlers();

    // warmup rejects with primitive
    clientMock.get.mockRejectedValue('boom');
    const globalResHandler = axiosMock.interceptors.response.use.mock.calls[0][1];
    const error: any = { config: { method: 'post', url: '/nifi-api/x', headers: {} }, response: { status: 403 } };
    await expect(globalResHandler(error)).rejects.toBeInstanceOf(Error);
  });
});
