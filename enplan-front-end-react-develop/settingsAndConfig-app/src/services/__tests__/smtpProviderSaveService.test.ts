import { toggleSmtpProviderEnable } from '../smtpProviderSaveService';
import * as serviceUtils from '../serviceUtils';

jest.mock('../serviceUtils', () => ({
  createSaveApiBody: jest.fn((headers, row, tableName, uniqueColumn = 'config_id') => ({
    tableName,
    csvData: [headers, row],
    hasHeaders: true,
    uniqueColumn,
  })),
  makeSaveApiCall: jest.fn(() => Promise.resolve({ status: 'Ok' })),
  buildCsvFromColumns: jest.fn((columns) => {
    const included = columns.filter((c: any) => c.include);
    return {
      headers: included.map((c: any) => c.name).join('|'),
      row: included.map((c: any) => c.value).join('|'),
    };
  }),
  buildInitialCsvColumns: jest.fn((op, formId) => {
    const columns = [{ name: '_ops', include: true, value: op }];
    if (op === 'u' || op === 'd') {
      if (!formId && formId !== 0) {
        throw new Error('id is required for update/delete operations');
      }
      columns.push({ name: 'config_id', include: true, value: String(formId) });
    } else {
      columns.push({ name: 'config_id', include: true, value: formId || '' });
    }
    return columns;
  }),
  // stub logging helpers used by smtpProviderSaveService
  logOperationStart: jest.fn(),
  logCsvData: jest.fn(),
  logOperationEnd: jest.fn(),
  logSaveSuccess: jest.fn(),
}));

describe('smtpProviderSaveService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('toggles provider to enabled', async () => {
    const result = await toggleSmtpProviderEnable('1', true);

    expect(serviceUtils.createSaveApiBody).toHaveBeenCalledWith(
      '_ops|id|is_active',
      'u|1|true',
      'smtp_config',
      'id'
    );
    expect(serviceUtils.makeSaveApiCall).toHaveBeenCalledWith(
      expect.objectContaining({
        tableName: 'smtp_config',
        uniqueColumn: 'id',
      }),
      'Toggle SMTP Provider Enable'
    );
    expect(result.status).toBe('Ok');
  });

  it('toggles provider to disabled', async () => {
    const result = await toggleSmtpProviderEnable('1', false);

    expect(serviceUtils.createSaveApiBody).toHaveBeenCalledWith(
      '_ops|id|is_active',
      'u|1|false',
      'smtp_config',
      'id'
    );
    expect(serviceUtils.makeSaveApiCall).toHaveBeenCalled();
    expect(result.status).toBe('Ok');
  });

  it('creates correct CSV format for toggle', async () => {
    await toggleSmtpProviderEnable('3', true);

    const callArgs = (serviceUtils.createSaveApiBody as jest.Mock).mock.calls[0];
    expect(callArgs[0]).toBe('_ops|id|is_active');
    expect(callArgs[1]).toBe('u|3|true');
    expect(callArgs[2]).toBe('smtp_config');
    expect(callArgs[3]).toBe('id');
  });
});

describe('saveServiceUtils core functions', () => {
  const saveUtilsPath = '../../utils/saveServiceUtils';

  it('escapeSingleQuotes and quoteString behave correctly', () => {
    const su = require(saveUtilsPath);
    expect(su.escapeSingleQuotes("noquotes")).toBe('noquotes');
    expect(su.escapeSingleQuotes("it\'s ok")).toBe("it''s ok");
    expect(su.quoteString(undefined)).toBe('NULL');
    expect(su.quoteString("abc")).toBe("'abc'");
    expect(su.quoteString("O'Connor")).toBe("'O''Connor'");
  });

  it('buildSqlTimestampFromDate path via formatTimestampFromDate', () => {
    const su = require(saveUtilsPath);
    const res = su.formatTimestampFromDate('2020-01-02T03:04:05Z');
    expect(res).toContain('2020-01-02');
    expect(res).toContain('03:04:05');
  });

  it('quoteJSON stringifies and handles errors', () => {
    const su = require(saveUtilsPath);
    expect(su.quoteJSON({ a: 1 })).toContain('"a":1');

    // Circular structure should be caught and return 'NULL'
    const a: any = {};
    a.self = a;
    const res = su.quoteJSON(a);
    expect(res).toBe('NULL');
  });

  it('getSaveEndpoint and getQueryEndpoint use env var fallback', () => {
    const su = require(saveUtilsPath);
    const old = process.env.REACT_APP_DATA_API_URL;
    process.env.REACT_APP_DATA_API_URL = 'http://example.test';
    expect(su.getSaveEndpoint()).toContain('http://example.test');
    expect(su.getQueryEndpoint()).toContain('http://example.test');
    process.env.REACT_APP_DATA_API_URL = old;
  });

  it('makeSaveApiCall handles success and API-level error', async () => {
    const axios = require('axios');
    jest.spyOn(axios, 'post').mockImplementationOnce(() => Promise.resolve({ data: { status: 'Ok' } }));
    const su = require(saveUtilsPath);
    const res = await su.makeSaveApiCall({ tableName: 't', csvData: ['h', 'r'], hasHeaders: true }, 'Op');
    expect(res.status).toBe('Ok');

    // API returns status Error -> should throw error with responseData
    jest.spyOn(axios, 'post').mockImplementationOnce(() => Promise.resolve({ data: { status: 'Error', message: 'bad', errorCode: 42 }, status: 200 }));
    await expect(su.makeSaveApiCall({ tableName: 't', csvData: ['h', 'r'], hasHeaders: true }, 'Op')).rejects.toThrow();

    // Network error -> should throw enhanced error
    jest.spyOn(axios, 'post').mockImplementationOnce(() => Promise.reject({ message: 'network', response: { status: 500, data: 'boom' } }));
    await expect(su.makeSaveApiCall({ tableName: 't', csvData: ['h', 'r'], hasHeaders: true }, 'Op')).rejects.toThrow('boom');
  });

  it('buildCsvFromColumns and buildInitialCsvColumns and createSaveApiBody', () => {
    const su = require(saveUtilsPath);
    const cols = [
      { name: 'a', include: true, value: '1' },
      { name: 'b', include: false, value: 'x' },
      { name: 'c', include: true, value: '3' },
    ];
    const built = su.buildCsvFromColumns(cols);
    expect(built.headers).toBe('a|c');
    expect(built.row).toBe('1|3');

    const init = su.buildInitialCsvColumns('n');
    expect(init[0].name).toBe('_ops');
    expect(init[1].name).toBe('id');

    // update without id should throw
    expect(() => su.buildInitialCsvColumns('u')).toThrow();

    const body = su.createSaveApiBody('h', 'r', 'tbl', 'uid');
    expect(body.csvData).toEqual(['h', 'r']);
    expect(body.uniqueColumn).toBe('uid');
  });

  it('logging helpers run without error', () => {
    const su = require(saveUtilsPath);
    su.logCsvData('h', 'r', { extra: 1 });
    su.logOperationStart('op', { a: 1 });
    su.logOperationEnd(5);
    su.logSaveSuccess('entity', 'id', { x: 1 });
  });
});

describe('fetchServiceUtils behaviour', () => {
  const fsPath = '../fetchServiceUtils';

  it('parseBooleanFlag handles multiple inputs', () => {
    const f = require(fsPath);
    expect(f.parseBooleanFlag(true)).toBe(true);
    expect(f.parseBooleanFlag(false)).toBe(false);
    expect(f.parseBooleanFlag(null)).toBe(false);
    expect(f.parseBooleanFlag('true')).toBe(true);
    expect(f.parseBooleanFlag('1')).toBe(true);
    expect(f.parseBooleanFlag('t')).toBe(true);
    expect(f.parseBooleanFlag('false')).toBe(false);
    expect(f.parseBooleanFlag('0')).toBe(false);
  });

  it('extractModelsFromExecuteSqlResponse handles csvData branch', () => {
    const f = require(fsPath);
    const root = {
      data: [
        { key: 'q1', value: { csvData: ['h1|h2', 'r1a|r1b', 'r2a|r2b'] } },
      ],
    };

    const parseCsvToDtos = (csvData: string[]) => {
      // skip header
      return csvData.slice(1).map((r) => {
        const parts = r.split('|');
        return { a: parts[0], b: parts[1] };
      });
    };

    const dtoToModel = (dto: any) => ({ a: dto.a, b: dto.b });

    const models = f.extractModelsFromExecuteSqlResponse(root, 'q1', parseCsvToDtos as any, {}, (r: any) => r, dtoToModel);
    expect(models.length).toBe(2);
    expect(models[0].a).toBe('r1a');
  });

  it('extractModelsFromExecuteSqlResponse handles records and array value branches', () => {
    const f = require(fsPath);
    const rootRecords = { data: [{ key: 'q2', value: { records: [{ id: 1 }, { id: 2 }] } }] };
    const models1 = f.extractModelsFromExecuteSqlResponse(rootRecords, 'q2', () => [], {}, (r: any) => r, (d: any) => ({ id: d.id }));
    expect(models1.length).toBe(2);

    const rootArray = { data: [{ key: 'q3', value: [{ id: 5 }] }] };
    const models2 = f.extractModelsFromExecuteSqlResponse(rootArray, 'q3', () => [], {}, (r: any) => r, (d: any) => ({ id: d.id }));
    expect(models2.length).toBe(1);
  });

  it('extractModelsFromExecuteSqlResponse handles fallback shapes', () => {
    const f = require(fsPath);
    const rootSql = { sqlResults: [{ records: [{ x: 1 }] }] };
    const modelsSql = f.extractModelsFromExecuteSqlResponse(rootSql, 'any', () => [], {}, (r: any) => r, (d: any) => ({ x: d.x }));
    expect(modelsSql.length).toBe(1);

    const rootResults = { results: [{ records: [{ y: 2 }] }] };
    const modelsRes = f.extractModelsFromExecuteSqlResponse(rootResults, 'any', () => [], {}, (r: any) => r, (d: any) => ({ y: d.y }));
    expect(modelsRes.length).toBe(1);

    const rootRecs = { records: [{ z: 3 }] };
    const modelsR = f.extractModelsFromExecuteSqlResponse(rootRecs, 'any', () => [], {}, (r: any) => r, (d: any) => ({ z: d.z }));
    expect(modelsR.length).toBe(1);
  });

  it('returns empty array for null root', () => {
    const f = require(fsPath);
    const models = f.extractModelsFromExecuteSqlResponse(null, 'x', () => [], {}, (r: any) => r, (d: any) => d);
    expect(models).toEqual([]);
  });
});

describe('saveCsvHelpers functions', () => {
  const p = '../saveCsvHelpers';

  it('finalizeCsvAndLog returns headers and row and calls logs', () => {
    const h = require(p);
    const cols = [{ name: 'a', include: true, value: '1' }, { name: 'b', include: true, value: '2' }];
    const res = h.finalizeCsvAndLog('Op', cols, { some: 'ctx' }, 5);
    expect(res.headers).toBe('a|b');
    expect(res.row).toBe('1|2');
  });

  it('addIdColumn enforces id for u/d and empty id for n', () => {
    const h = require(p);
    const cols1: any[] = [];
    h.addIdColumn(cols1, 'n');
    expect(cols1[0].name).toBe('id');
    expect(cols1[0].value).toBe('');

    const cols2: any[] = [];
    expect(() => h.addIdColumn(cols2, 'u')).toThrow();
    h.addIdColumn(cols2, 'u', 5);
    expect(cols2[0].value).toBe('5');
  });

  it('addTimestamps adds created_at/updated_at as appropriate', () => {
    const h = require(p);
    const cols: any[] = [];
    h.addTimestamps(cols, 'n');
    // for 'n' both created_at and updated_at are added
    expect(cols.find((c) => c.name === 'created_at')).toBeTruthy();
    expect(cols.find((c) => c.name === 'updated_at')).toBeTruthy();

    const cols2: any[] = [];
    h.addTimestamps(cols2, 'u');
    expect(cols2.find((c) => c.name === 'created_at')).toBeUndefined();
    expect(cols2.find((c) => c.name === 'updated_at')).toBeTruthy();
  });

  it('pushOptionalQuoted only pushes when value present', () => {
    const h = require(p);
    const cols: any[] = [];
    h.pushOptionalQuoted(cols, 'f', undefined);
    expect(cols.length).toBe(0);
    h.pushOptionalQuoted(cols, 'f', "val'");
    expect(cols.length).toBe(1);
    // Single quote should be escaped as double single quote
    expect(cols[0].value).toBe("'val'''");
  });

  it('addIsActiveColumn resolves defaults correctly', () => {
    const h = require(p);
    const cols: any[] = [];
    h.addIsActiveColumn(cols, undefined, true, 'n');
    expect(cols[0].value).toBe('true');
    const cols2: any[] = [];
    h.addIsActiveColumn(cols2, undefined, true, 'u');
    expect(cols2[0].value).toBe('false');
    const cols3: any[] = [];
    h.addIsActiveColumn(cols3, false, true, 'n');
    expect(cols3[0].value).toBe('false');
  });
});

describe('serviceUtils wrappers', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  it('addTimestampField adds formatted timestamp when none provided and when provided', () => {
    // Mock the underlying saveServiceUtils used by serviceUtils
    jest.doMock('../../utils/saveServiceUtils', () => ({
      formatTimestamp: () => 'FORMATTED_NOW',
      formatDateToTimestamp: (s: string) => `FORMATTED_${s}`,
      formatTimestampForJson: () => 'JSON_TS',
      makeSaveApiCall: jest.fn(),
      buildCsvFromColumns: jest.fn(),
      buildInitialCsvColumns: jest.fn((op: any, formId: any, idField: any) => [{ name: idField, include: true, value: formId ?? '' }]),
      createSaveApiBody: jest.fn((h: any, r: any, t: any, u: any) => ({ tableName: t, csvData: [h, r], hasHeaders: true, uniqueColumn: u })),
      logCsvData: jest.fn(),
      logOperationStart: jest.fn(),
      logOperationEnd: jest.fn(),
      logSaveSuccess: jest.fn(),
    }));

    const serviceUtils = jest.requireActual('../serviceUtils');
    const cols: Array<{ name: string; include: boolean; value: string }> = [];

    // No timestamp provided -> uses formatTimestamp
    serviceUtils.addTimestampField(cols, 'tsField');
    expect(cols.length).toBe(1);
    expect(cols[0].name).toBe('tsField');
    expect(cols[0].value).toBe('FORMATTED_NOW');

    // Provided timestamp should use formatDateToTimestamp
    serviceUtils.addTimestampField(cols, 'tsField2', '2020-01-01');
    expect(cols.length).toBe(2);
    expect(cols[1].value).toBe('FORMATTED_2020-01-01');
  });

  it('buildInitialCsvColumns delegates with config_id and createSaveApiBody passes through', () => {
    // Test that buildInitialCsvColumns uses 'config_id' field name
    const cols = serviceUtils.buildInitialCsvColumns('n', 'FORMID');
    expect(cols).toBeTruthy();
    expect(cols[0].name).toBe('_ops');
    expect(cols[0].value).toBe('n');
    expect(cols[1].name).toBe('config_id');
    expect(cols[1].value).toBe('FORMID');

    // Test createSaveApiBody defaults to config_id
    const body = serviceUtils.createSaveApiBody('_h', 'r', 'my_table');
    expect(body.tableName).toBe('my_table');
    expect(body.csvData).toEqual(['_h', 'r']);
    expect(body.uniqueColumn).toBe('config_id');
  });
});

