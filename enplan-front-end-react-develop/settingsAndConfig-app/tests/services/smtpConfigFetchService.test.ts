import { jest } from '@jest/globals';

// Mock common utilities used by the service. The service under test calls
// `parseCsvToDtos` with a factory function; our mock will call the factory
// so the service's internal row-to-dto mapping is exercised.
jest.mock('commonApp/apiServiceUtils', () => ({
  createSqlQueryConfig: jest.fn(() => ({})),
  createApiPayload: jest.fn(() => ({})),
  parseCsvToDtos: jest.fn((csvData: string[], _headerMapping: any, factory: any) => {
    if (!csvData || csvData.length < 2) return [];
    const headers = csvData[0].split('|');
    const rows = csvData.slice(1);
    return rows.map((row: string) => {
      const values = row.split('|').map((v: string) => {
        const cleaned = v.replace(/^'|'$/g, '');
        if (cleaned === '') return undefined;
        if (/^true$/i.test(cleaned)) return true;
        if (/^false$/i.test(cleaned)) return false;
        // keep numbers as strings here; the mapper will parseInt when needed
        return cleaned;
      });
      const obj: any = {};
      headers.forEach((h: string, idx: number) => {
        obj[h] = values[idx];
      });
      return factory(obj);
    });
  }),
}));

// Import the functions under test lazily inside tests where needed so module
// mocks above are applied.
describe('smtpConfigFetchService additional tests', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  it('parseAndMapData warns and returns empty array when not enough CSV rows', () => {
    const { parseAndMapData } = require('../../src/services/smtpConfigFetchService');
    const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

    const result = parseAndMapData([]);

    expect(result).toEqual([]);
    expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('parseAndMapData: Not enough CSV data rows'));

    warnSpy.mockRestore();
  });

  it('parseAndMapData maps CSV rows to models and handles missing password', () => {
    const { parseAndMapData } = require('../../src/services/smtpConfigFetchService');

    const csvData = [
      'id|provider|smtp_server|port|encryption|username|password|from_email|is_active|created_at|updated_at',
      "3|'Outlook'|'smtp.example.com'|587|'STARTTLS'|'user@example.com'|''|'from@example.com'|True|'2025-01-01'|'2025-01-01'",
    ];

    const models = parseAndMapData(csvData);

    expect(models).toHaveLength(1);
    const model = models[0];
    expect(model.id).toBe('3');
    expect(model.provider).toBe('Outlook');
    expect(model.smtp_server).toBe('smtp.example.com');
    expect(model.port).toBe(587);
    expect(model.username).toBe('user@example.com');
    // Empty password in CSV should result in undefined/absence and has_password false
    expect(model.password === undefined || model.password === '').toBeTruthy();
    expect(model.has_password).toBeFalsy();
    expect(model.is_active).toBeTruthy();
    expect(model.is_enable).toBeTruthy();
  });

  it('fetchSmtpConfigsFromApi handles executeSqlApi throwing an error without response', async () => {
    // Ensure the executeSqlApi's axios call will reject with a plain Error (no response property)
    const axios = require('axios');
    axios.post = jest.fn(() => Promise.reject(new Error('network failure')));

    // Set a base URL so fetchSmtpConfigsFromApi proceeds to call executeSqlApi
    const original = process.env.REACT_APP_DATA_API_URL;
    process.env.REACT_APP_DATA_API_URL = 'https://localhost:3000';

    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    const { fetchSmtpConfigsFromApi } = require('../../src/services/smtpConfigFetchService');

    const result = await fetchSmtpConfigsFromApi();

    expect(result).toEqual([]);
    // Verify that the service logged the high-level error message (but did not try to log response details)
    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('fetchSmtpConfigsFromApi: Error fetching SMTP configs:'), expect.any(Error));

    errorSpy.mockRestore();
    process.env.REACT_APP_DATA_API_URL = original;
  });
});
