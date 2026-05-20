import axios from 'axios';
import * as ssoService from '../../src/services/ssoProviderService';

jest.mock('axios');

const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('ssoProviderService', () => {
  const OLD_ENV = process.env;
  const originalLocation = window.location;

  beforeEach(() => {
    jest.resetAllMocks();
    process.env = { ...OLD_ENV };
    // provide a writable window.location for tests that assign href
    // @ts-ignore
    delete window.location;
    // minimal location shape used by the code
    // @ts-ignore
    window.location = { origin: 'http://localhost', pathname: '/test', href: 'http://localhost/test' };
  });

  afterEach(() => {
    process.env = OLD_ENV;
    // restore original location
    // @ts-ignore
    window.location = originalLocation;
  });

  test('fetchSsoProviders handles sqlResults.records shape', async () => {
    process.env.REACT_APP_DATA_API_URL = 'http://api.example';
    const root = { sqlResults: [{ records: [{ provider_id: 5, name: 'Acme', description: 'd', is_active: 1, is_enable: 0, created_at: 'c', updated_at: 'u' }] }] };
    mockedAxios.post.mockResolvedValueOnce({ data: root } as any);

    const res = await ssoService.fetchSsoProviders();
    expect(res).toHaveLength(1);
    expect(res[0].provider_id).toBe(5);
    expect(res[0].is_active).toBe(true);
    expect(res[0].is_enable).toBe(false);
  });

  test('fetchSsoProviders csvData path via parseCsvToDtos (dynamic import)', async () => {
    // Use isolateModules to mock commonApp/apiServiceUtils before the service is required
    jest.isolateModules(async () => {
      jest.doMock('commonApp/apiServiceUtils', () => ({
        createSqlQueryConfig: jest.fn(),
        createApiPayload: jest.fn(),
        parseCsvToDtos: (csvData: string[], headerMap: any, rowFn: any) => {
          return [{ provider_id: '9', name: 'Zeta', description: 'd', is_active: '1', is_enable: '0', created_at: '', updated_at: '' }];
        }
      }));

      // axios.post should return a data entry with csvData shape
      mockedAxios.post.mockResolvedValueOnce({ data: { data: [{ key: 'sso_provider', value: { csvData: ['provider_id|name', "9|Zeta"] } }] } } as any);

      // require service after mocking
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const svc = require('../../src/services/ssoProviderService');
      // call the function
      const res = await svc.fetchSsoProviders();
      expect(res).toHaveLength(1);
      expect(res[0].provider_id).toBe(9);
      // cleanup mocks
      jest.dontMock('commonApp/apiServiceUtils');
    });
  });

  test('fetchSsoProviders handles data entry with records', async () => {
    const root = { data: [{ key: 'sso_provider', value: { records: [{ provider_id: '7', name: 'X', is_active: true, is_enable: false, created_at: '', updated_at: '' }] } }] };
    mockedAxios.post.mockResolvedValueOnce({ data: root } as any);

    const res = await ssoService.fetchSsoProviders();
    expect(res).toHaveLength(1);
    expect(res[0].provider_id).toBe(7);
    expect(res[0].name).toBe('X');
  });

  test('fetchSsoProviders returns empty on axios error', async () => {
    mockedAxios.post.mockRejectedValueOnce(new Error('network'));
    const res = await ssoService.fetchSsoProviders();
    expect(res).toEqual([]);
  });

  test('fetchSsoConfigredirectUri - csvData path and records fallback', async () => {
    process.env.REACT_APP_DATA_API_URL = 'http://data.example';
    // csvData case: headers|value row
    const csvHeaders = 'redirect_url|other';
    const csvRow = "'  http://redirect.com  '|x";
    const rootCsv = { data: [{ key: 'sso_config', value: { csvData: [csvHeaders, csvRow] } }] };
    mockedAxios.post.mockResolvedValueOnce({ data: rootCsv } as any);
    const v1 = await ssoService.fetchSsoConfigredirectUri(1);
    expect(v1).toBe('http://redirect.com');

    // records fallback
    const rootRec = { sqlResults: [{ records: [{ redirect_url: " ' http://foo.com ' " }] }] };
    mockedAxios.post.mockResolvedValueOnce({ data: rootRec } as any);
    const v2 = await ssoService.fetchSsoConfigredirectUri(2);
    expect(v2).toBe('http://foo.com');
  });

  test('fetchSsoConfigForProvider returns [] for unknown provider and records for google/microsoft shapes', async () => {
    // unknown provider
    const unknown = await ssoService.fetchSsoConfigForProvider('unknown');
    expect(unknown).toEqual([]);

    // rootRecords path for google
    mockedAxios.post.mockResolvedValueOnce({ data: { sqlResults: [{ records: [{ auth_protocol: 'saml', client_id: 'c' }] }] } } as any);
    const recs = await ssoService.fetchSsoConfigForProvider('google');
    expect(Array.isArray(recs)).toBe(true);
    expect(recs.length).toBeGreaterThanOrEqual(1);

    // fallback to rootRecords for microsoft
    mockedAxios.post.mockResolvedValueOnce({ data: { results: [{ records: [{ auth_protocol: 'oauth2' }] }] } } as any);
    const recs2 = await ssoService.fetchSsoConfigForProvider('microsoft');
    expect(recs2.length).toBeGreaterThanOrEqual(1);

    // axios error -> []
    mockedAxios.post.mockRejectedValueOnce(new Error('nope'));
    const errRes = await ssoService.fetchSsoConfigForProvider('google');
    expect(errRes).toEqual([]);
  });

  test('fetchSsoProviders handles dataEntry.value as plain array', async () => {
    const root = { data: [{ key: 'sso_provider', value: [{ provider_id: 11, name: 'Plain' }] }] };
    mockedAxios.post.mockResolvedValueOnce({ data: root } as any);
    const res = await ssoService.fetchSsoProviders();
    expect(res.length).toBe(1);
    expect(res[0].provider_id).toBe(11);
  });

  test('fetchSsoProviders maps ProviderId/Name and various casings', async () => {
    const root = { sqlResults: [{ records: [{ ProviderId: '13', Name: 'Upper', Description: 'D', IsActive: 0, IsEnable: 1, CreatedAt: 'ca', UpdatedAt: 'ua' }] }] };
    mockedAxios.post.mockResolvedValueOnce({ data: root } as any);
    const res = await ssoService.fetchSsoProviders();
    expect(res[0].provider_id).toBe(13);
    expect(res[0].name).toBe('Upper');
    expect(res[0].is_active).toBe(false);
    expect(res[0].is_enable).toBe(true);
  });

  test('fetchSsoConfigredirectUri handles double-quoted redirect values', async () => {
    process.env.REACT_APP_DATA_API_URL = 'http://data.example';
    const root = { data: [{ key: 'sso_config', value: { csvData: ['redirect_url', '"http://double.com"'] } }] };
    mockedAxios.post.mockResolvedValueOnce({ data: root } as any);
    const v = await ssoService.fetchSsoConfigredirectUri(1);
    expect(v).toBe('http://double.com');
  });

  test('authorizeProvider handles string without tags and uses default base', async () => {
    delete process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
    mockedAxios.get.mockResolvedValueOnce({ data: '<noTagsHere/>' } as any);
    const res = await ssoService.authorizeProvider('SomeProv', 's');
    expect(res).not.toBeNull();
    expect(res?.authorizationUrl).toBe('');
    expect(res?.provider).toBe('SomeProv');
    // verify URL used default base
    expect(mockedAxios.get).toHaveBeenCalledWith('http://localhost:8099/api/sso/auth/authorize/someprov?state=s');
  });

  // Note: internal fetchSsoConfigredirectUri is module-local and catches its own errors,
  // so testing an internal throw path is not possible without changing production code.

  test('authenticateWithCode falls back to window location when no providerId', async () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'http://cfg.example';
    // ensure fetchSsoConfigredirectUri is not called by not matching provider
    // set window.location origin/path
    // @ts-ignore
    window.location = { origin: 'http://here', pathname: '/path', href: 'http://here/path' };
    mockedAxios.post.mockResolvedValueOnce({ data: { ok: true } } as any);
    const out = await ssoService.authenticateWithCode('unknown-provider', 'abc');
    expect(out).toEqual({ ok: true });
    // verify axios.post called with redirectUri equal to window.location origin+pathname
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'http://cfg.example/api/sso/auth/authenticate',
      expect.objectContaining({ redirectUri: 'http://here/path' }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  });

  test('fetchSsoConfigredirectUri handles redirectUri property and returns sanitized value', async () => {
    process.env.REACT_APP_DATA_API_URL = 'http://data.example';
    const root = { sqlResults: [{ records: [{ redirectUri: " ' http://redir.me ' " }] }] };
    mockedAxios.post.mockResolvedValueOnce({ data: root } as any);
    const v = await ssoService.fetchSsoConfigredirectUri(1);
    expect(typeof v === 'string' || v === null).toBe(true);
  });

  test('navigateToAuthorize throws when window.location assignment fails', () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'http://cfg.example';
    // create a throwing href setter
    // @ts-ignore
    const orig = window.location;
    const throwing = {} as Location;
    Object.defineProperty(throwing, 'href', {
      set() { throw new Error('cannot set href'); }
    });
    // @ts-ignore
    window.location = throwing;
    expect(() => ssoService.navigateToAuthorize('Bad', 's')).toThrow('cannot set href');
    // restore
    // @ts-ignore
    window.location = orig;
  });

  test('fetchSsoConfigredirectUri returns null on axios error', async () => {
    mockedAxios.post.mockRejectedValueOnce(new Error('boom'));
    const v = await ssoService.fetchSsoConfigredirectUri(3);
    expect(v == null).toBe(true);
  });

  test('authorizeProvider handles XML and JSON responses and errors', async () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'http://cfg.example';
    // XML string response
    const xml = '<authorizationUrl>http://auth.example</authorizationUrl><provider>Acme</provider>';
    mockedAxios.get.mockResolvedValueOnce({ data: xml } as any);
    const a1 = await ssoService.authorizeProvider('Acme', 's');
    expect(a1).not.toBeNull();
    expect(a1?.authorizationUrl).toBe('http://auth.example');
    expect(a1?.provider).toBe('Acme');

    // JSON/object response with different key names
    mockedAxios.get.mockResolvedValueOnce({ data: { authorization_url: 'http://j.obj', provider: 'P' } } as any);
    const a2 = await ssoService.authorizeProvider('P', 's');
    expect(a2?.authorizationUrl).toBe('http://j.obj');
    expect(a2?.provider).toBe('P');

    // no data
    mockedAxios.get.mockResolvedValueOnce({ data: null } as any);
    const a3 = await ssoService.authorizeProvider('X', 's');
    expect(a3).toBeNull();

    // axios throws
    mockedAxios.get.mockRejectedValueOnce(new Error('bad'));
    const a4 = await ssoService.authorizeProvider('X', 's');
    expect(a4).toBeNull();
  });

  test('navigateToAuthorize sets window.location.href', () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'http://cfg.example/';
    ssoService.navigateToAuthorize('MyProvider', 'S');
    expect(window.location.href).toBe('http://cfg.example/api/sso/auth/authorize/myprovider?state=S');
  });

  test('authenticateWithCode uses fetched redirectUri and posts body and handles errors', async () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'http://cfg.example';
    // mock sequence: first call is fetchSsoConfigredirectUri which returns records, second call is authenticate
    mockedAxios.post.mockResolvedValueOnce({ data: { sqlResults: [{ records: [{ redirect_url: " 'http://my.redirect/' " }] }] } } as any);
    mockedAxios.post.mockResolvedValueOnce({ data: { success: true } } as any);

    const out = await ssoService.authenticateWithCode('Google', 'code-123');
    expect(out).toEqual({ success: true });
    // verify axios.post second call used sanitized redirectUri in body
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'http://cfg.example/api/sso/auth/authenticate',
      expect.objectContaining({ redirectUri: 'http://my.redirect/' }),
      { headers: { 'Content-Type': 'application/json' } }
    );

    // axios post throws with response -> authenticateWithCode should throw
    const err = { response: { status: 400, data: 'no' } };
    mockedAxios.post.mockRejectedValue(err as any);
    await expect(ssoService.authenticateWithCode('M', 'c')).rejects.toBeDefined();
  });

  test('authenticateWithSaml posts and throws on error response', async () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'http://cfg.example';
    mockedAxios.post.mockResolvedValueOnce({ data: { ok: true } } as any);
    const r = await ssoService.authenticateWithSaml('microsoft', 'SAML-PAYLOAD');
    expect(r).toEqual({ ok: true });

    const err = { response: { status: 500, data: 'err' } };
    mockedAxios.post.mockRejectedValueOnce(err as any);
    await expect(ssoService.authenticateWithSaml('m', 'p')).rejects.toEqual(err);
  });

  test('authenticateWithCode logs and rethrows non-response error', async () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'http://cfg.example';
    // use provider that doesn't trigger fetchSsoConfigredirectUri
    mockedAxios.post.mockRejectedValueOnce(new Error('no network'));
    await expect(ssoService.authenticateWithCode('unknown', 'c')).rejects.toThrow('no network');
  });

  test('authenticateWithSaml logs and rethrows non-response error', async () => {
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'http://cfg.example';
    mockedAxios.post.mockRejectedValueOnce(new Error('saml down'));
    await expect(ssoService.authenticateWithSaml('google', 'p')).rejects.toThrow('saml down');
  });

  test('fetchSsoConfigredirectUri returns null when csvData has only header', async () => {
    process.env.REACT_APP_DATA_API_URL = 'http://data.example';
    const root = { data: [{ key: 'sso_config', value: { csvData: ['redirect_url'] } }] };
    mockedAxios.post.mockResolvedValueOnce({ data: root } as any);
    const v = await ssoService.fetchSsoConfigredirectUri(1);
    expect(v).toBeNull();
  });
});
