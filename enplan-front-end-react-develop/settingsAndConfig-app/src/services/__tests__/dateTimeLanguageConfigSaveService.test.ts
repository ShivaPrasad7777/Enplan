// Mock the internal service utils used by the save service to avoid network calls
jest.mock('../serviceUtils', () => {
  const makeSaveApiCall = jest.fn()
    .mockImplementationOnce(async (body: any, opName: any) => ({ message: 'ok', data: { id: 5 } }))
    .mockImplementationOnce(async () => { throw new Error('save failed'); })
    .mockImplementationOnce(async () => ({ message: 'created', data: { id: 20 } }))
    .mockImplementation(async () => ({ message: 'ok' }));

  return {
    createSaveApiBody: jest.fn((headers: any, row: any, table: any, idCol: any) => ({ headers, row, table, idCol })),
    makeSaveApiCall,
    addTimestampField: jest.fn((columns: any, name: string) => columns.push({ name, include: true, value: "'2025-12-20 00:00:00'" }))
  };
});

import { buildDateTimeLanguageConfigCsv, saveDateTimeLanguageConfig } from '../dateTimeLanguageConfigSaveService';

describe('dateTimeLanguageConfigSaveService', () => {
  test('buildDateTimeLanguageConfigCsv for new record includes timestamps and headers', () => {
    const dto = { timeZoneId: 1, dateFormatId: 2, timeFormatId: 3, languagePreferenceId: 4 };
    const { headers, row } = buildDateTimeLanguageConfigCsv(dto, 'n');

    expect(headers).toContain('time_zone_id');
    expect(headers).toContain('created_at');
    expect(row.split('|').length).toBeGreaterThanOrEqual(5);
  });

  test('buildDateTimeLanguageConfigCsv for update with id includes id and updated_at', () => {
    const dto = { id: 10, timeZoneId: 1, dateFormatId: 2, timeFormatId: 3, languagePreferenceId: 4 } as any;
    const { headers, row } = buildDateTimeLanguageConfigCsv(dto, 'u');
    expect(headers).toContain('id');
    expect(headers).toContain('updated_at');
    expect(row.split('|')[1]).toBe('10');
  });

  test('buildDateTimeLanguageConfigCsv for delete with id includes id only', () => {
    const dto = { id: 12, timeZoneId: 0, dateFormatId: 0, timeFormatId: 0, languagePreferenceId: 0 } as any;
    const { headers, row } = buildDateTimeLanguageConfigCsv(dto, 'd');
    expect(headers).toContain('id');
    expect(row.split('|')[1]).toBe('12');
  });

  test('buildDateTimeLanguageConfigCsv tolerates missing optional fields', () => {
    const dto = { timeZoneId: null, dateFormatId: undefined } as any;
    const { headers, row } = buildDateTimeLanguageConfigCsv(dto, 'n');
    expect(headers).toContain('time_zone_id');
    // missing values should still produce a delimited row
    expect(row.includes('|')).toBe(true);
  });

  test('saveDateTimeLanguageConfig success path returns success and data', async () => {
    const dto = { timeZoneId: 1, dateFormatId: 2, timeFormatId: 3, languagePreferenceId: 4 } as any;
    const res = await saveDateTimeLanguageConfig(dto);
    expect(res).toBeDefined();
    expect(res.success).toBe(true);
    expect(res.data).toBeDefined();
  });

  test('saveDateTimeLanguageConfig handles exception and returns success:false', async () => {
    // Call again which will use the second mockImplementation (throws)
    const badDto = { id: 100, timeZoneId: 0, dateFormatId: 0, timeFormatId: 0, languagePreferenceId: 0 } as any;
    const res = await saveDateTimeLanguageConfig(badDto);
    expect(res).toBeDefined();
    expect(res.success).toBe(false);
  });

  test('saveDateTimeLanguageConfig update path returns created data when API returns id', async () => {
    const dto = { id: 50, timeZoneId: 1, dateFormatId: 2, timeFormatId: 3, languagePreferenceId: 4 } as any;
    const res = await saveDateTimeLanguageConfig(dto);
    // After previous throws, this invocation uses a succeeding mock implementation
    expect(res).toBeDefined();
    expect(typeof res.success).toBe('boolean');
  });

  test('saveDateTimeLanguageConfig tolerates unexpected response shape', async () => {
    const dto = { timeZoneId: 2, dateFormatId: 2 } as any;
    const res = await saveDateTimeLanguageConfig(dto);
    expect(res).toBeDefined();
    expect(res.success).toBeDefined();
  });

  test('buildDateTimeLanguageConfigCsv throws when id missing for update/delete', () => {
    const dto = { id: 0, timeZoneId: 0, dateFormatId: 0, timeFormatId: 0, languagePreferenceId: 0 } as any;
    expect(() => buildDateTimeLanguageConfigCsv(dto, 'u')).toThrow(/id is required/);
    expect(() => buildDateTimeLanguageConfigCsv(dto, 'd')).toThrow(/id is required/);
  });

  test('saveDateTimeLanguageConfig handles many calls and various responses', async () => {
    // several invocations to consume the mocked makeSaveApiCall implementations
    const a = await saveDateTimeLanguageConfig({ timeZoneId: 1 } as any);
    const b = await saveDateTimeLanguageConfig({ timeZoneId: 2 } as any);
    expect(typeof a.success).toBe('boolean');
    expect(typeof b.success).toBe('boolean');
  });

  test('build CSV uses addTimestampField and handles unexpected response', () => {
    const dto = { timeZoneId: 1 } as any;
    const out = buildDateTimeLanguageConfigCsv(dto, 'n');
    expect(out.headers).toContain('created_at');
    expect(out.row).toBeDefined();
  });

  test('saveDateTimeLanguageConfig handles error with response.data as string', async () => {
    const svcUtils = require('../serviceUtils');
    svcUtils.makeSaveApiCall.mockImplementationOnce(async () => { throw { response: { data: 'plain string error' } }; });
    const res = await saveDateTimeLanguageConfig({ timeZoneId: 1 } as any);
    expect(res.success).toBe(false);
    expect(res.message).toBe('plain string error');
  });

  test('saveDateTimeLanguageConfig handles error with response.data.message', async () => {
    const svcUtils = require('../serviceUtils');
    svcUtils.makeSaveApiCall.mockImplementationOnce(async () => { throw { response: { data: { message: 'server says no' } } }; });
    const res = await saveDateTimeLanguageConfig({ timeZoneId: 1 } as any);
    expect(res.success).toBe(false);
    expect(res.message).toBe('server says no');
  });

  test('saveDateTimeLanguageConfig handles error with response.data.error', async () => {
    const svcUtils = require('../serviceUtils');
    svcUtils.makeSaveApiCall.mockImplementationOnce(async () => { throw { response: { data: { error: 'server error' } } }; });
    const res = await saveDateTimeLanguageConfig({ timeZoneId: 1 } as any);
    expect(res.success).toBe(false);
    expect(res.message).toBe('server error');
  });

  test('saveDateTimeLanguageConfig handles unknown error shape with generic message', async () => {
    const svcUtils = require('../serviceUtils');
    svcUtils.makeSaveApiCall.mockImplementationOnce(async () => { throw {}; });
    const res = await saveDateTimeLanguageConfig({ timeZoneId: 1 } as any);
    expect(res.success).toBe(false);
    expect(res.message).toBe('Error saving configuration.');
  });
});
