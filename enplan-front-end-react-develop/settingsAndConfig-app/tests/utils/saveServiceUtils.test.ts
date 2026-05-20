import axios from 'axios';
import * as utils from '../../src/utils/saveServiceUtils';

jest.mock('axios');

describe('saveServiceUtils', () => {
  const mockedAxios = axios as jest.Mocked<typeof axios>;
  let consoleLogSpy: jest.SpyInstance<any, any>;
  let consoleErrorSpy: jest.SpyInstance<any, any>;

  beforeEach(() => {
    jest.resetAllMocks();
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
  });

  test('escapeSingleQuotes leaves string without quotes unchanged', () => {
    expect(utils.escapeSingleQuotes('abc')).toBe('abc');
  });

  test("escapeSingleQuotes doubles single quotes", () => {
    expect(utils.escapeSingleQuotes("O'Hara")).toBe("O''Hara");
  });

  test('quoteString returns NULL for null/undefined and quotes otherwise', () => {
    expect(utils.quoteString(undefined)).toBe('NULL');
    expect(utils.quoteString(null)).toBe('NULL');
    expect(utils.quoteString("O'Hara")).toBe("'O''Hara'");
  });

  test('formatTimestampFromDate returns expected sql timestamp', () => {
    expect(utils.formatTimestampFromDate('2025-01-02T03:04:05.000Z')).toBe("'2025-01-02 03:04:05'");
  });

  test('formatTimestamp uses Date.toISOString (mocked) and returns expected', () => {
    const isoSpy = jest.spyOn(Date.prototype, 'toISOString').mockReturnValue('2025-01-02T03:04:05.678Z');
    expect(utils.formatTimestamp()).toBe("'2025-01-02 03:04:05'");
    isoSpy.mockRestore();
  });

  test('quoteJSON stringifies objects and returns quoted JSON, and handles stringify error', () => {
    const obj = { a: 1 };
    expect(utils.quoteJSON(obj)).toBe(utils.quoteString(JSON.stringify(obj)));

    // Create a circular object to trigger JSON.stringify error
    const a: any = {};
    a.self = a;
    const err = utils.quoteJSON(a);
    expect(err).toBe('NULL');
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  test('getSaveEndpoint and getQueryEndpoint pick env vars or default', () => {
    const origApi = process.env.REACT_APP_DATA_API_URL;
    const origSettings = process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
    delete process.env.REACT_APP_DATA_API_URL;
    delete process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;

    expect(utils.getSaveEndpoint()).toContain('http://localhost:8099');
    expect(utils.getQueryEndpoint()).toContain('http://localhost:8099');

    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'http://settings:8002';
    expect(utils.getSaveEndpoint()).toContain('http://settings:8002');
    expect(utils.getQueryEndpoint()).toContain('http://settings:8002');

    process.env.REACT_APP_DATA_API_URL = 'http://data:8000';
    expect(utils.getSaveEndpoint()).toContain('http://data:8000');
    expect(utils.getQueryEndpoint()).toContain('http://data:8000');

    process.env.REACT_APP_DATA_API_URL = origApi;
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = origSettings;
  });

  test('makeSaveApiCall handles success statuses Ok and Success and Error responseData', async () => {
    const body = { tableName: 't', csvData: ['h', 'r'], hasHeaders: true };

    mockedAxios.post.mockResolvedValueOnce({ data: { status: 'Ok', info: 1 } });
    const resOk = await utils.makeSaveApiCall(body, 'Op');
    expect(resOk).toEqual({ status: 'Ok', info: 1 });

    mockedAxios.post.mockResolvedValueOnce({ data: { status: 'Success', info: 2 } });
    const resSuccess = await utils.makeSaveApiCall(body);
    expect(resSuccess).toEqual({ status: 'Success', info: 2 });

    // When response data indicates Error, throw
    mockedAxios.post.mockResolvedValueOnce({ data: { status: 'Error', message: 'boom' } });
    await expect(utils.makeSaveApiCall(body, 'SaveOp')).rejects.toThrow('boom');
  });

  

  test('makeSaveApiCall handles axios rejection with various error shapes', async () => {
    const body = { tableName: 't', csvData: ['h', 'r'], hasHeaders: true };

    // Case: response.data is string
    mockedAxios.post.mockRejectedValueOnce({ response: { data: 'plain error', status: 400 } });
    await expect(utils.makeSaveApiCall(body)).rejects.toThrow('plain error');

    // Case: response.data.message
    mockedAxios.post.mockRejectedValueOnce({ response: { data: { message: 'msg' }, status: 422 } });
    await expect(utils.makeSaveApiCall(body)).rejects.toThrow('msg');

    // Case: response.data.error
    mockedAxios.post.mockRejectedValueOnce({ response: { data: { error: 'err' }, status: 500 } });
    await expect(utils.makeSaveApiCall(body)).rejects.toThrow('err');

    // Case: error.message only
    mockedAxios.post.mockRejectedValueOnce(new Error('network fail'));
    await expect(utils.makeSaveApiCall(body)).rejects.toThrow('network fail');
  });

  test('makeSaveApiCall uses default message when error has no info', async () => {
    const body = { tableName: 't', csvData: ['h', 'r'], hasHeaders: true };
    const plainErr = {};
    mockedAxios.post.mockRejectedValueOnce(plainErr as any);

    await expect(utils.makeSaveApiCall(body)).rejects.toMatchObject({ message: 'Error saving data.' });
  });

  test('quoteJSON returns NULL for undefined and null', () => {
    expect(utils.quoteJSON(undefined)).toBe('NULL');
    expect(utils.quoteJSON(null)).toBe('NULL');
  });

  test('formatDateToTimestamp with provided date string returns expected', () => {
    expect(utils.formatDateToTimestamp('2025-01-02T03:04:05.000Z')).toBe("'2025-01-02 03:04:05'");
  });

  test('formatTimestampForJson returns ISO without ms and Z', () => {
    const isoSpy = jest.spyOn(Date.prototype, 'toISOString').mockReturnValue('2025-01-02T03:04:05.678Z');
    expect(utils.formatTimestampForJson()).toBe('2025-01-02T03:04:05');
    isoSpy.mockRestore();
  });

  test('formatDateToTimestamp returns formatTimestamp when no dateString provided', () => {
    const isoSpy = jest.spyOn(Date.prototype, 'toISOString').mockReturnValue('2025-01-02T03:04:05.678Z');
    expect(utils.formatDateToTimestamp()).toBe("'2025-01-02 03:04:05'");
    isoSpy.mockRestore();
  });

  test('buildCsvFromColumns filters and joins correctly', () => {
    const cols = [
      { name: 'a', include: true, value: '1' },
      { name: 'b', include: false, value: 'x' },
      { name: 'c', include: true, value: '2' },
    ];
    expect(utils.buildCsvFromColumns(cols)).toEqual({ headers: 'a|c', row: '1|2' });
  });

  test('buildInitialCsvColumns for n/u/d and missing id error', () => {
    const newCols = utils.buildInitialCsvColumns('n');
    expect(newCols.length).toBe(2);
    expect(newCols[0].value).toBe('n');
    expect(newCols[1].value).toBe('');

    const upd = utils.buildInitialCsvColumns('u', '123', 'myId');
    expect(upd[1].value).toBe('123');
    expect(upd[1].name).toBe('myId');

    expect(() => utils.buildInitialCsvColumns('d')).toThrow('id is required for update/delete operations');
    const del = utils.buildInitialCsvColumns('d', '999');
    expect(del[1].value).toBe('999');
  });

  test('createSaveApiBody returns correct structure', () => {
    const body = utils.createSaveApiBody('h', 'r', 'table');
    expect(body).toEqual({ tableName: 'table', csvData: ['h', 'r'], hasHeaders: true, uniqueColumn: 'id' });
  });

  test('logging helpers call console.log with expected payloads', () => {
    // CSV log with extra
    (consoleLogSpy.mockClear as any)();
    utils.logCsvData('h', 'r', { extra: 1 });
    expect(consoleLogSpy).toHaveBeenCalledWith('CSV Debug:', expect.objectContaining({ headers: 'h', row: 'r', extra: 1 }));

    (consoleLogSpy.mockClear as any)();
    utils.logOperationStart('save', { k: 'v' });
    expect(consoleLogSpy).toHaveBeenCalledWith('=== SAVE START ===');
    expect(consoleLogSpy).toHaveBeenCalledWith('Context:', { k: 'v' });

    (consoleLogSpy.mockClear as any)();
    utils.logOperationEnd(5);
    expect(consoleLogSpy).toHaveBeenCalledWith('-----');

    (consoleLogSpy.mockClear as any)();
    utils.logOperationEnd();
    expect(consoleLogSpy).toHaveBeenCalledWith('-'.repeat(30));

    (consoleLogSpy.mockClear as any)();
    utils.logSaveSuccess('Entity', 42, { info: true });
    expect(consoleLogSpy).toHaveBeenCalledWith('✅ Database save successful', expect.objectContaining({ entityType: 'Entity', identifier: 42, info: true }));
  });

  test('escapeSingleQuotes handles multiple single quotes', () => {
    expect(utils.escapeSingleQuotes("it's Mike's")).toBe("it''s Mike''s");
  });

  test('logCsvData without additional data only logs headers and row', () => {
    (consoleLogSpy.mockClear as any)();
    utils.logCsvData('heads', 'rows');
    expect(consoleLogSpy).toHaveBeenCalledWith('CSV Debug:', expect.objectContaining({ headers: 'heads', row: 'rows' }));
  });

  test('logOperationStart without data only logs operation name', () => {
    (consoleLogSpy.mockClear as any)();
    utils.logOperationStart('TestOp');
    expect(consoleLogSpy).toHaveBeenCalledWith('=== TESTOP START ===');
    expect(consoleLogSpy).not.toHaveBeenCalledWith('Context:', expect.anything());
  });

  test('logOperationEnd with zero length logs empty string', () => {
    (consoleLogSpy.mockClear as any)();
    utils.logOperationEnd(0);
    expect(consoleLogSpy).toHaveBeenCalledWith('');
  });

  test('logSaveSuccess without additionalInfo only logs entity type and identifier', () => {
    (consoleLogSpy.mockClear as any)();
    utils.logSaveSuccess('User', 'user123');
    expect(consoleLogSpy).toHaveBeenCalledWith('✅ Database save successful', expect.objectContaining({ entityType: 'User', identifier: 'user123' }));
  });

  test('makeSaveApiCall logs success for Ok and Success statuses', async () => {
    const body = { tableName: 't', csvData: ['h', 'r'], hasHeaders: true };

    consoleLogSpy.mockClear();
    mockedAxios.post.mockResolvedValueOnce({ data: { status: 'Ok' } });
    await utils.makeSaveApiCall(body);
    expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining('✅ Database'));

    consoleLogSpy.mockClear();
    mockedAxios.post.mockResolvedValueOnce({ data: { status: 'Success' } });
    await utils.makeSaveApiCall(body, 'CustomOp');
    expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining('✅ Database'));
  });

  test('getSaveEndpoint prioritizes REACT_APP_DATA_API_URL over REACT_APP_SETTINGS_AND_CONFIG_API_URL', () => {
    const origData = process.env.REACT_APP_DATA_API_URL;
    const origSettings = process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;

    process.env.REACT_APP_DATA_API_URL = 'http://data:8001';
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'http://settings:8002';

    expect(utils.getSaveEndpoint()).toContain('http://data:8001');

    delete process.env.REACT_APP_DATA_API_URL;
    expect(utils.getSaveEndpoint()).toContain('http://settings:8002');

    process.env.REACT_APP_DATA_API_URL = origData;
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = origSettings;
  });

  test('getQueryEndpoint prioritizes REACT_APP_DATA_API_URL over REACT_APP_SETTINGS_AND_CONFIG_API_URL', () => {
    const origData = process.env.REACT_APP_DATA_API_URL;
    const origSettings = process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;

    process.env.REACT_APP_DATA_API_URL = 'http://data:8001';
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = 'http://settings:8002';

    expect(utils.getQueryEndpoint()).toContain('http://data:8001');

    delete process.env.REACT_APP_DATA_API_URL;
    expect(utils.getQueryEndpoint()).toContain('http://settings:8002');

    process.env.REACT_APP_DATA_API_URL = origData;
    process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL = origSettings;
  });

  test('createSaveApiBody accepts custom uniqueColumn', () => {
    const body = utils.createSaveApiBody('h', 'r', 'mytable', 'custom_id');
    expect(body.uniqueColumn).toBe('custom_id');
  });

  test('buildInitialCsvColumns accepts custom idColumnName', () => {
    const cols = utils.buildInitialCsvColumns('n', undefined, 'entity_id');
    expect(cols[1].name).toBe('entity_id');
  });

  test('buildCsvFromColumns handles empty columns array', () => {
    const result = utils.buildCsvFromColumns([]);
    expect(result).toEqual({ headers: '', row: '' });
  });

  test('buildCsvFromColumns handles all columns excluded', () => {
    const cols = [
      { name: 'a', include: false, value: '1' },
      { name: 'b', include: false, value: '2' },
    ];
    const result = utils.buildCsvFromColumns(cols);
    expect(result).toEqual({ headers: '', row: '' });
  });

  test('quoteString handles empty string', () => {
    expect(utils.quoteString('')).toBe("''");
  });

  test('makeSaveApiCall enhances error with responseData and status when caught', async () => {
    const body = { tableName: 't', csvData: ['h', 'r'], hasHeaders: true };
    mockedAxios.post.mockRejectedValueOnce({ response: { data: { message: 'bad' }, status: 404 } });

    try {
      await utils.makeSaveApiCall(body);
      fail('Expected to throw');
    } catch (e: any) {
      expect(e.status).toBe(404);
      expect(e.responseData).toEqual({ message: 'bad' });
      expect(e.originalError).toBeDefined();
    }
  });
});
