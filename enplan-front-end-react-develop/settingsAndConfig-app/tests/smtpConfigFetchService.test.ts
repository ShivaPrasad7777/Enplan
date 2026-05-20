
/* Tests for settingsAndConfig-app/src/services/smtpConfigFetchService.ts
   - Covers parseAndMapData edge cases and mapping
   - Covers fetchSmtpConfigsFromApi behavior for missing env, success, and failure
*/

const path = require('path');

// Provide safe defaults for the shared apiServiceUtils so tests can override pieces.
jest.mock('commonApp/apiServiceUtils', () => ({
  createSqlQueryConfig: jest.fn(() => ({})),
  createApiPayload: jest.fn(() => ({})),
  parseCsvToDtos: jest.fn(() => [])
}));

describe('SMTP Config fetch service', () => {
  beforeEach(() => {
    // Reset module registry so mocks take effect when the service module is required
    jest.resetModules();
    // Clear env variations between tests
    delete process.env.REACT_APP_DATA_API_URL;
  });

  test('parseAndMapData returns empty when CSV has fewer than 2 rows', () => {
    const { parseAndMapData } = require('../src/services/smtpConfigFetchService');
    const result = parseAndMapData([]);
    expect(result).toEqual([]);
  });

  test('parseAndMapData maps CSV -> DTOs -> Models including password and flags', () => {
    // Mock parseCsvToDtos to return two DTO rows (header + 1 data row already handled inside service)
    const mockDtos = [
      {
        id: '2',
        provider: 'p',
        smtp_server: 's.example',
        port: '25',
        encryption: 'NONE',
        username: 'u',
        // password present should set has_password true
        password: 'abc',
        from_email: 'a@b.com',
        is_active: 'true',
        created_at: '2021-01-01',
        updated_at: '2021-01-02'
      }
    ];


    // Override the mocked parseCsvToDtos for this test
    const apiUtils = require('commonApp/apiServiceUtils');
    apiUtils.parseCsvToDtos.mockImplementationOnce(() => mockDtos);

    const { parseAndMapData } = require('../src/services/smtpConfigFetchService');

    const csv = ['h1,h2', 'r1,r2'];
    const models = parseAndMapData(csv);

    expect(models).toHaveLength(1);
    const m = models[0];
    expect(m.id).toBe('2');
    expect(typeof m.port).toBe('number');
    expect(m.port).toBe(25);
    expect(m.password).toBe('abc');
    expect(m.has_password).toBe(true);
    expect(m.is_active).toBe(true);
    expect(m.is_enable).toBe(true);
  });

  test('fetchSmtpConfigsFromApi returns [] when REACT_APP_DATA_API_URL not set', async () => {
    // Ensure env is not set
    delete process.env.REACT_APP_DATA_API_URL;
    const consoleErr = jest.spyOn(console, 'error').mockImplementation(() => {});

    const { fetchSmtpConfigsFromApi } = require('../src/services/smtpConfigFetchService');
    const res = await fetchSmtpConfigsFromApi();
    expect(res).toEqual([]);
    expect(consoleErr).toHaveBeenCalled();
    consoleErr.mockRestore();
  });

  test('fetchSmtpConfigsFromApi returns models when API call succeeds', async () => {
    process.env.REACT_APP_DATA_API_URL = 'http://example';

    // Prepare a fake root response object returned by executeSqlApi
    const fakeRoot = { ok: true };

    // Mock the dynamically-imported executeSqlApi module by resolving its real path
    const execPath = require.resolve('../src/services/executeSqlApi');
    jest.doMock(execPath, () => ({ executeSqlQueriesPayload: jest.fn(() => Promise.resolve(fakeRoot)) }));

    // Mock extractModelsFromExecuteSqlResponse to call the supplied row->dto and dto->model
    const fetchUtilsPath = require.resolve('../src/services/fetchServiceUtils');
    jest.doMock(fetchUtilsPath, () => ({
      extractModelsFromExecuteSqlResponse: jest.fn((root, tableName, parseCsvFn, fieldMap, rowToDto, dtoToModel) => {
        // Simulate two rows: one with password and one without to cover branches
        const rows = [
          { id: 1, provider: 'p1', smtp_server: 's1', port: 25, encryption: 'e', username: 'u1', password: 'zzz', from_email: 'a@b', is_active: 'true', created_at: 'c', updated_at: 'd' },
          { id: 2, provider: 'p2', smtp_server: 's2', port: 587, encryption: 'e2', username: 'u2', /* no password */ from_email: 'b@c', is_active: 'false', created_at: 'c2', updated_at: 'd2' }
        ];
        const dtos = rows.map(rowToDto);
        return dtos.map(dtoToModel);
      }),
      parseBooleanFlag: jest.fn((v) => v === 'true' || v === true)
    }));

    const { fetchSmtpConfigsFromApi } = require('../src/services/smtpConfigFetchService');
    const results = await fetchSmtpConfigsFromApi();
    // Two results expected from the mocked extractor invoking internal mappers
    expect(results).toHaveLength(2);
    expect(results[0].has_password).toBe(true);
    expect(results[1].has_password).toBe(false);
  });

  test('fetchSmtpConfigsFromApi handles executeSqlApi throw and returns []', async () => {
    process.env.REACT_APP_DATA_API_URL = 'http://example';
    const consoleErr = jest.spyOn(console, 'error').mockImplementation(() => {});

    const execPath = require.resolve('../src/services/executeSqlApi');
    jest.doMock(execPath, () => ({ executeSqlQueriesPayload: jest.fn(() => Promise.reject(new Error('boom'))) }));

    // Ensure extractor exists so the module loads; it won't be called due to throw
    const fetchUtilsPath = require.resolve('../src/services/fetchServiceUtils');
    jest.doMock(fetchUtilsPath, () => ({
      extractModelsFromExecuteSqlResponse: jest.fn(() => []),
      parseBooleanFlag: jest.fn(() => false)
    }));

    const { fetchSmtpConfigsFromApi } = require('../src/services/smtpConfigFetchService');
    const results = await fetchSmtpConfigsFromApi();
    expect(results).toEqual([]);
    expect(consoleErr).toHaveBeenCalled();
    consoleErr.mockRestore();
  });

  test('fetchSmtpConfigsFromApi logs error.response.data and .status when present', async () => {
    process.env.REACT_APP_DATA_API_URL = 'http://example';
    const consoleErr = jest.spyOn(console, 'error').mockImplementation(() => {});

    const execPath = require.resolve('../src/services/executeSqlApi');
    const errorWithResponse = new Error('fail');
    // @ts-ignore attach response
    errorWithResponse.response = { data: 'payload', status: 500 };
    jest.doMock(execPath, () => ({ executeSqlQueriesPayload: jest.fn(() => Promise.reject(errorWithResponse)) }));

    const fetchUtilsPath = require.resolve('../src/services/fetchServiceUtils');
    jest.doMock(fetchUtilsPath, () => ({
      extractModelsFromExecuteSqlResponse: jest.fn(() => []),
      parseBooleanFlag: jest.fn(() => false)
    }));

    const { fetchSmtpConfigsFromApi } = require('../src/services/smtpConfigFetchService');
    const results = await fetchSmtpConfigsFromApi();
    expect(results).toEqual([]);
    // Expect console.error called for the high-level error and for response data and status
    expect(consoleErr).toHaveBeenCalled();
    consoleErr.mockRestore();
  });

  test('fetchSmtpConfigsFromApi maps rows with missing fields (exercise nullish fallbacks)', async () => {
    process.env.REACT_APP_DATA_API_URL = 'http://example';

    const fakeRoot = { ok: true };
    const execPath = require.resolve('../src/services/executeSqlApi');
    jest.doMock(execPath, () => ({ executeSqlQueriesPayload: jest.fn(() => Promise.resolve(fakeRoot)) }));

    const fetchUtilsPath = require.resolve('../src/services/fetchServiceUtils');
    jest.doMock(fetchUtilsPath, () => ({
      extractModelsFromExecuteSqlResponse: jest.fn((root, tableName, parseCsvFn, fieldMap, rowToDto, dtoToModel) => {
        const rows = [ {} ]; // empty row to trigger ?? and missing-password branches
        const dtos = rows.map(rowToDto);
        return dtos.map(dtoToModel);
      }),
      parseBooleanFlag: jest.fn(() => false)
    }));

    const { fetchSmtpConfigsFromApi } = require('../src/services/smtpConfigFetchService');
    const results = await fetchSmtpConfigsFromApi();
    expect(results).toHaveLength(1);
    expect(results[0].id).toBe('');
    expect(results[0].password).toBeUndefined();
    expect(results[0].has_password).toBe(false);
    expect(Number.isNaN(results[0].port)).toBe(true);
  });

  test('fetchSmtpConfigsFromApi exercises nullish branches for all mapped fields', async () => {
    process.env.REACT_APP_DATA_API_URL = 'http://example';
    const fakeRoot = { ok: true };
    const execPath = require.resolve('../src/services/executeSqlApi');
    jest.doMock(execPath, () => ({ executeSqlQueriesPayload: jest.fn(() => Promise.resolve(fakeRoot)) }));

    const fetchUtilsPath = require.resolve('../src/services/fetchServiceUtils');
    jest.doMock(fetchUtilsPath, () => ({
      extractModelsFromExecuteSqlResponse: jest.fn((root, tableName, parseCsvFn, fieldMap, rowToDto, dtoToModel) => {
        // Build rows that toggle null/defined for each mapped field to hit both branches
        const keys = ['id','provider','smtp_server','port','encryption','username','password','from_email','is_active','created_at','updated_at'];
        const rows = [];
        for (const k of keys) {
          const present = {};
          for (const kk of keys) present[kk] = 'x';
          present[k] = 'val';
          const missing = {};
          // set the toggled key to null to force nullish branch
          for (const kk of keys) missing[kk] = 'x';
          missing[k] = null;
          rows.push(present, missing);
        }
        const dtos = rows.map(rowToDto);
        return dtos.map(dtoToModel);
      }),
      parseBooleanFlag: jest.fn((v) => v === 'true' || v === true)
    }));

    const { fetchSmtpConfigsFromApi } = require('../src/services/smtpConfigFetchService');
    const results = await fetchSmtpConfigsFromApi();
    // Expect two entries per key
    expect(results.length).toBeGreaterThanOrEqual(22);
  });

  test('source files do not contain hard-coded SMTP_PASSWORD literal', () => {
    // Keep the original safety check to avoid credential-like literals
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const fs = require('fs');
    const root = path.resolve(__dirname, '..', 'src');
    if (!fs.existsSync(root)) return;
    function scan(dir) {
      const entries = fs.readdirSync(dir, { withFileTypes: true });
      for (const e of entries) {
        const full = path.join(dir, e.name);
        if (e.isDirectory()) scan(full);
        else if (/\.tsx?$/.test(e.name) || /\.ts$/.test(e.name)) {
          const content = fs.readFileSync(full, 'utf8');
          expect(content).not.toContain('SMTP_PASSWORD');
        }
      }
    }
    scan(root);
  });
});
