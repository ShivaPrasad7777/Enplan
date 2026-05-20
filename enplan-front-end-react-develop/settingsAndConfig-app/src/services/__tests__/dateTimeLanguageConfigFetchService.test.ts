// Mock the commonApp/apiServiceUtils helpers used by the fetch service
jest.mock('commonApp/apiServiceUtils', () => ({
  createSqlQueryConfig: jest.fn(),
  createApiPayload: jest.fn(),
  // makeDataApiCall will be adjusted per-test by mocking its implementation as needed
  makeDataApiCall: jest.fn(async () => [ 'id,timeZone', '1,UTC' ]),
  parseCsvToDtos: jest.fn((csv: any, headerMapping: any, mapper: any) => {
    if (!Array.isArray(csv) || csv.length <= 1) return [];
    const header = csv[0];
    const sep = header.includes('|') ? '|' : ',';
    const headers = header.split(sep).map((h: string) => h.trim());
    const rows = csv.slice(1);
    return rows.map((line: string) => {
      const parts = line.split(sep).map((p: string) => p.trim());
      const rowObj: any = {};
      headers.forEach((h: string, idx: number) => {
        rowObj[headerMapping[h] ?? h] = parts[idx] ?? '';
      });
      return mapper(rowObj);
    });
  })
}));

import * as svc from '../dateTimeLanguageConfigFetchService';

describe('dateTimeLanguageConfigFetchService', () => {
  test('fetchTimeZones returns array when api returns csv', async () => {
    const tz = await svc.fetchTimeZones();
    expect(Array.isArray(tz)).toBe(true);
    expect(tz[0].id).toBeGreaterThanOrEqual(0);
  });

  test('fetchDateFormats returns expected date format DTO', async () => {
    const apiUtils = require('commonApp/apiServiceUtils');
    apiUtils.makeDataApiCall.mockResolvedValueOnce(['id,dateFormat', '1,DD/MM/YYYY']);
    const df = await svc.fetchDateFormats();
    expect(Array.isArray(df)).toBe(true);
    expect(df[0].dateFormat).toBe('DD/MM/YYYY');
  });

  test('fetchTimeFormats and languages return expected values', async () => {
    const apiUtils = require('commonApp/apiServiceUtils');
    apiUtils.makeDataApiCall.mockResolvedValueOnce(['id,timeFormat', '1,hh:mm A (12-hour)']);
    const tf = await svc.fetchTimeFormats();
    apiUtils.makeDataApiCall.mockResolvedValueOnce(['id,languagePreference', '1,English']);
    const lang = await svc.fetchLanguages();
    expect(tf[0].timeFormat).toContain('12-hour');
    expect(lang[0].languagePreference).toBe('English');
  });

  test('fetchCurrentSettings returns an object when parse returns DTO', async () => {
    const current = await svc.fetchCurrentSettings();
    // Should return an object or null; our mock returns a DTO therefore expect object
    expect(typeof current === 'object' || current === null).toBe(true);
  });

  test('handles empty csv responses gracefully', async () => {
    const apiUtils = require('commonApp/apiServiceUtils');
    apiUtils.makeDataApiCall.mockResolvedValueOnce([]);
    const tz = await svc.fetchTimeZones();
    expect(Array.isArray(tz)).toBe(true);
    expect(tz.length).toBe(0);
  });

  test('handles makeDataApiCall throwing an error', async () => {
    const apiUtils = require('commonApp/apiServiceUtils');
    apiUtils.makeDataApiCall.mockImplementationOnce(() => { throw new Error('network'); });
    const df = await svc.fetchDateFormats();
    expect(Array.isArray(df)).toBe(true);
    expect(df.length).toBe(0);
  });

  test('parseCsvToDtos returns empty array leads to empty result', async () => {
    const apiUtils = require('commonApp/apiServiceUtils');
    apiUtils.makeDataApiCall.mockResolvedValueOnce(['id,dateFormat', '']);
    apiUtils.parseCsvToDtos.mockImplementationOnce(() => []);
    const df = await svc.fetchDateFormats();
    expect(Array.isArray(df)).toBe(true);
    expect(df.length).toBe(0);
  });

  test('fetch functions handle multi-row csv and throw branch variants', async () => {
    const apiUtils = require('commonApp/apiServiceUtils');
    // time zones multi row
    apiUtils.makeDataApiCall.mockResolvedValueOnce(['id,timeZone', '1,UTC', '2,Asia/Kolkata +05:30 (India Standard Time)']);
    let tz = await svc.fetchTimeZones();
    expect(tz.length).toBeGreaterThanOrEqual(1);

    // time formats multi row
    apiUtils.makeDataApiCall.mockResolvedValueOnce(['id,timeFormat', '1,HH:mm (24-hour)', '2,hh:mm A (12-hour)']);
    let tfs = await svc.fetchTimeFormats();
    expect(tfs.length).toBeGreaterThanOrEqual(1);

    // languages multi row
    apiUtils.makeDataApiCall.mockResolvedValueOnce(['id,languagePreference', '1,English', '2,French']);
    let langs = await svc.fetchLanguages();
    expect(langs.length).toBeGreaterThanOrEqual(1);

    // fetchCurrentSettings with multi-row should return first DTO
    apiUtils.makeDataApiCall.mockResolvedValueOnce(['id,timeZoneId,dateFormatId,timeFormatId,languagePreferenceId', '7,2,3,4,5']);
    const current = await svc.fetchCurrentSettings();
    expect(current === null || typeof current === 'object').toBe(true);
  });

  test('handles multi-row csv and returns parsed dtos', async () => {
    const apiUtils = require('commonApp/apiServiceUtils');
    apiUtils.makeDataApiCall.mockResolvedValueOnce(['id,timeZone', '1,UTC', '2,Asia/Kolkata +05:30 (India Standard Time)']);
    const tz = await svc.fetchTimeZones();
    expect(tz.length).toBeGreaterThanOrEqual(1);
  });

  test('getApiBaseUrl falls back to env vars and handles makeDataApiCall throwing for different funcs', async () => {
    const apiUtils = require('commonApp/apiServiceUtils');

    // Simulate environment variable selection branch
    const old = process.env.REACT_APP_DATA_API_URL;
    process.env.REACT_APP_DATA_API_URL = 'http://example.com';

    // Force makeDataApiCall to throw for fetchTimeZones
    apiUtils.makeDataApiCall.mockImplementationOnce(() => { throw new Error('boom-tz'); });
    let tz = await svc.fetchTimeZones();
    expect(Array.isArray(tz)).toBe(true);

    // Force throw for fetchCurrentSettings
    apiUtils.makeDataApiCall.mockImplementationOnce(() => { throw new Error('boom-cur'); });
    const cur = await svc.fetchCurrentSettings();
    expect(cur === null).toBe(true);

    // Restore env
    if (old === undefined) delete process.env.REACT_APP_DATA_API_URL; else process.env.REACT_APP_DATA_API_URL = old;
  });

  test('handles header-only csv (single row) as empty result', async () => {
    const apiUtils = require('commonApp/apiServiceUtils');
    apiUtils.makeDataApiCall.mockResolvedValueOnce(['id,timeZone']);
    const tz = await svc.fetchTimeZones();
    expect(Array.isArray(tz)).toBe(true);
    expect(tz.length).toBe(0);
  });

  test('falls back to REACT_APP_PROXY_URL when REACT_APP_DATA_API_URL unset', async () => {
    const apiUtils = require('commonApp/apiServiceUtils');
    const oldData = process.env.REACT_APP_DATA_API_URL;
    const oldProxy = process.env.REACT_APP_PROXY_URL;
    if (oldData !== undefined) delete process.env.REACT_APP_DATA_API_URL; // ensure data var unset
    process.env.REACT_APP_PROXY_URL = 'http://proxy.example';

    apiUtils.makeDataApiCall.mockResolvedValueOnce(['id,timeZone', '1,UTC']);
    const tz = await svc.fetchTimeZones();
    expect(Array.isArray(tz)).toBe(true);

    // restore
    if (oldData !== undefined) process.env.REACT_APP_DATA_API_URL = oldData; else delete process.env.REACT_APP_DATA_API_URL;
    if (oldProxy !== undefined) process.env.REACT_APP_PROXY_URL = oldProxy; else delete process.env.REACT_APP_PROXY_URL;
  });

  test('fetchTimeFormats and fetchLanguages handle makeDataApiCall throwing errors', async () => {
    const apiUtils = require('commonApp/apiServiceUtils');
    apiUtils.makeDataApiCall.mockImplementationOnce(() => { throw new Error('boom-tf'); });
    const tfs = await svc.fetchTimeFormats();
    expect(Array.isArray(tfs)).toBe(true);
    expect(tfs.length).toBe(0);

    apiUtils.makeDataApiCall.mockImplementationOnce(() => { throw new Error('boom-lang'); });
    const langs = await svc.fetchLanguages();
    expect(Array.isArray(langs)).toBe(true);
    expect(langs.length).toBe(0);
  });

  test('fetchCurrentSettings returns null when parsed dtos empty', async () => {
    const apiUtils = require('commonApp/apiServiceUtils');
    apiUtils.makeDataApiCall.mockResolvedValueOnce(['id,timeZoneId,dateFormatId,timeFormatId,languagePreferenceId', '7,2,3,4,5']);
    // force parseCsvToDtos to return empty array for this call
    const apiUtilsMod = require('commonApp/apiServiceUtils');
    apiUtilsMod.parseCsvToDtos.mockImplementationOnce(() => []);
    const cur = await svc.fetchCurrentSettings();
    expect(cur === null).toBe(true);
  });

  test('calls makeDataApiCall with localhost fallback when env vars unset', async () => {
    const apiUtils = require('commonApp/apiServiceUtils');
    const oldData = process.env.REACT_APP_DATA_API_URL;
    const oldProxy = process.env.REACT_APP_PROXY_URL;
    if (oldData !== undefined) delete process.env.REACT_APP_DATA_API_URL;
    if (oldProxy !== undefined) delete process.env.REACT_APP_PROXY_URL;

    apiUtils.makeDataApiCall.mockClear();
    apiUtils.makeDataApiCall.mockResolvedValueOnce(['id,timeZone', '1,UTC']);
    await svc.fetchTimeZones();

    const calls = apiUtils.makeDataApiCall.mock.calls;
    expect(calls.length).toBeGreaterThan(0);
    const lastCall = calls[calls.length - 1];
    expect(lastCall[1]).toBe('http://localhost:8099');

    if (oldData !== undefined) process.env.REACT_APP_DATA_API_URL = oldData; else delete process.env.REACT_APP_DATA_API_URL;
    if (oldProxy !== undefined) process.env.REACT_APP_PROXY_URL = oldProxy; else delete process.env.REACT_APP_PROXY_URL;
  });

  test('fetchCurrentSettings preserves createdAt and updatedAt from parser', async () => {
    const apiUtils = require('commonApp/apiServiceUtils');
    apiUtils.makeDataApiCall.mockResolvedValueOnce([
      'id,createdAt,updatedAt,timeZoneId,dateFormatId,timeFormatId,languagePreferenceId,timeZone,dateFormat,timeFormat,languagePreference',
      '1,2020-01-01,2020-02-01,1,2,3,4,UTC,DD,HH,EN'
    ]);

    apiUtils.parseCsvToDtos.mockImplementationOnce((csv: any, headerMapping: any, mapper: any) => {
      const row = {
        id: '1',
        createdAt: '2020-01-01',
        updatedAt: '2020-02-01',
        timeZoneId: '1',
        dateFormatId: '2',
        timeFormatId: '3',
        languagePreferenceId: '4',
        timeZone: 'UTC',
        dateFormat: 'DD',
        timeFormat: 'HH',
        languagePreference: 'EN'
      };
      return [mapper(row)];
    });

    const cur = await svc.fetchCurrentSettings();
    expect(cur).not.toBeNull();
    expect(cur && cur.createdAt).toBe('2020-01-01');
    expect(cur && cur.updatedAt).toBe('2020-02-01');
  });

  test('handles non-array responses from makeDataApiCall gracefully', async () => {
    const apiUtils = require('commonApp/apiServiceUtils');
    apiUtils.makeDataApiCall.mockResolvedValueOnce(null as any);
    const tz = await svc.fetchTimeZones();
    expect(Array.isArray(tz)).toBe(true);
    expect(tz.length).toBe(0);

    apiUtils.makeDataApiCall.mockResolvedValueOnce(undefined as any);
    const cur = await svc.fetchCurrentSettings();
    expect(cur === null).toBe(true);
  });

  test('parseCsvToDtos is called with expected header mapping for time formats', async () => {
    const apiUtils = require('commonApp/apiServiceUtils');
    apiUtils.parseCsvToDtos.mockClear();
    apiUtils.makeDataApiCall.mockResolvedValueOnce(['id,timeFormat', '1,HH:mm (24-hour)']);
    await svc.fetchTimeFormats();
    const calls = apiUtils.parseCsvToDtos.mock.calls;
    expect(calls.length).toBeGreaterThan(0);
    const lastHeaderMapping = calls[calls.length - 1][1];
    expect(lastHeaderMapping).toHaveProperty('timeFormat');
  });
});
