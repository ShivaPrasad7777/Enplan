/* eslint-env jest */
/* eslint-disable @typescript-eslint/no-explicit-any */
jest.mock('../src/services/fetchHelpers', () => ({
  ...(jest.requireActual('../src/services/fetchHelpers') as any),
  fetchCsvModels: jest.fn()
}));

import { fetchCsvModels } from '../src/services/fetchHelpers';
import dataTypeService, { DataTypeDto, DataTypeModel } from '../src/services/dataTypeService';

const mockedFetch = fetchCsvModels as unknown as jest.Mock;

describe('dataTypeService', () => {
  beforeEach(() => {
    mockedFetch.mockReset();
  });

  it('calls fetchCsvModels with expected config and returns models', async () => {
    const returnModels: DataTypeModel[] = [{ id: '1', key: 'k', label: 'l' }];
    mockedFetch.mockResolvedValue(returnModels);

    const result = await dataTypeService.fetchDataTypes();

    expect(result).toBe(returnModels);
    expect(mockedFetch).toHaveBeenCalledTimes(1);
    const config = mockedFetch.mock.calls[0][0];
    expect(config.queryName).toBe('GetDataTypeMaster');
    expect(config.tableName).toBe('datatypemaster');
    expect(Array.isArray(config.columns)).toBe(true);
    expect(config.columns).toHaveLength(3);
    expect(config.headerMapping).toEqual({ Id: 'id', Key: 'key', Label: 'label' });
    expect(config.pageSize).toBe(500);

    // exercise rowToDto (converts null/undefined -> '', stringifies values)
    const rowToDto = config.rowToDto as (r: any) => DataTypeDto;
    const dto = rowToDto({ Id: null, Key: undefined, Label: 123 });
    expect(dto).toEqual({ Id: '', Key: '', Label: '123' });

    // exercise mapDtoToModel (maps Id/Key/Label -> id/key/label and stringifies)
    const mapDtoToModel = config.mapDtoToModel as (d: DataTypeDto) => DataTypeModel;
    const model = mapDtoToModel({ Id: '2', Key: 'kk', Label: null as any });
    expect(model).toEqual({ id: '2', key: 'kk', label: '' });
  });

  it('rowToDto stringifies non-string values and uses empty strings for missing properties', async () => {
    mockedFetch.mockResolvedValue([]);
    await dataTypeService.fetchDataTypes();
    const config = mockedFetch.mock.calls[0][0];
    const rowToDto = config.rowToDto as (r: any) => DataTypeDto;
    expect(rowToDto({})).toEqual({ Id: '', Key: '', Label: '' });
    expect(rowToDto({ Id: 0, Key: false, Label: { nested: 'x' } })).toEqual({ Id: '0', Key: 'false', Label: '[object Object]' });
  });

  it('default export contains fetchDataTypes function', () => {
    expect(typeof dataTypeService.fetchDataTypes).toBe('function');
  });
});
import { jest } from '@jest/globals';

const makeDataApiCall = jest.fn();
const parseCsvToDtos = jest.fn();
const createSqlQueryConfig = jest.fn();
const createApiPayload = jest.fn();

jest.mock('commonApp/apiServiceUtils', () => ({
  makeDataApiCall: (...args: any[]) => makeDataApiCall(...args),
  parseCsvToDtos: (...args: any[]) => parseCsvToDtos(...args),
  createSqlQueryConfig: (...args: any[]) => createSqlQueryConfig(...args),
  createApiPayload: (...args: any[]) => createApiPayload(...args),
}));

import { fetchMastersFromApi } from '../src/services/masterFetchService';

beforeEach(() => {
  makeDataApiCall.mockReset();
  parseCsvToDtos.mockReset();
  createSqlQueryConfig.mockReset();
  createApiPayload.mockReset();

  // Simple defaults for helpers used by the service
  createSqlQueryConfig.mockImplementation((name: string) => ({ name }));
  createApiPayload.mockImplementation((payload: any) => payload);
});

test('returns empty array when API returns empty array', async () => {
  makeDataApiCall.mockResolvedValue([]);
  const res = await fetchMastersFromApi();
  expect(res).toEqual([]);
  expect(makeDataApiCall).toHaveBeenCalled();
});

test('returns empty array when API returns header-only string', async () => {
  makeDataApiCall.mockResolvedValue('Id,MasterName\n');
  const res = await fetchMastersFromApi();
  expect(res).toEqual([]);
});

test('parses multiple pages and assigns stable serial numbers', async () => {
  // Simulate two pages: first returns 2 rows (equal to pageSize -> triggers next page), second returns 1 row (less than pageSize -> stop)
  makeDataApiCall
    .mockResolvedValueOnce(['Id,MasterName', 'r1', 'r2'])
    .mockResolvedValueOnce(['Id,MasterName', 'r3']);

  // parseCsvToDtos should be called with the combined CSV and the row mapper; call the mapper to exercise rowDataToDto
  parseCsvToDtos.mockImplementation((csvCombined: string[], _headerMap: any, rowMapper: Function) => {
    const rows = csvCombined.slice(1);
    return rows.map((r: string, idx: number) =>
      rowMapper({ Id: idx + 1, MasterName: `name${idx + 1}`, Toggle: idx % 2 === 0 ? 'true' : false, Buddy: idx % 2 === 0 ? 'false' : 'true', CreatedDate: '2020-01-0' + (idx + 1) })
    );
  });

  const results = await fetchMastersFromApi(2);
  expect(results).toHaveLength(3);
  // serial should be assigned starting at 1 in returned order
  expect(results.map(r => r.serial)).toEqual([1, 2, 3]);
  // masterName mapping and toggle conversions
  expect(results[0].masterName).toBe('name1');
  expect(results[0].toggle).toBe(true);
  expect(results[1].toggle).toBe(false);
});

test('handles object responses with csv string, records and data arrays', async () => {
  // csv property
  makeDataApiCall.mockResolvedValueOnce({ csv: 'Id,MasterName\nr1' });
  parseCsvToDtos.mockImplementation((csvCombined: string[], _headerMap: any, rowMapper: Function) => {
    return [rowMapper({ Id: 1, MasterName: 'csvRow', Toggle: 'true', Buddy: 'false', CreatedDate: '2020-02-01' })];
  });
  let res = await fetchMastersFromApi();
  expect(res).toHaveLength(1);
  expect(res[0].masterName).toBe('csvRow');

  // records array
  makeDataApiCall.mockResolvedValueOnce({ records: ['Id,MasterName', 'r1'] });
  parseCsvToDtos.mockImplementation((csvCombined: string[], _headerMap: any, rowMapper: Function) => {
    return [rowMapper({ Id: 2, MasterName: 'recordRow', Toggle: false, Buddy: true, CreatedDate: '2020-03-01' })];
  });
  res = await fetchMastersFromApi();
  expect(res[0].masterName).toBe('recordRow');

  // data array
  makeDataApiCall.mockResolvedValueOnce({ data: ['Id,MasterName', 'r1'] });
  parseCsvToDtos.mockImplementation((csvCombined: string[], _headerMap: any, rowMapper: Function) => {
    return [rowMapper({ Id: 3, MasterName: 'dataRow', Toggle: 'false', Buddy: 'true', CreatedDate: '2020-04-01' })];
  });
  res = await fetchMastersFromApi();
  expect(res[0].masterName).toBe('dataRow');
});

test('propagates errors from CSV parsing', async () => {
  makeDataApiCall.mockResolvedValue(['Id,MasterName', 'r1']);
  parseCsvToDtos.mockImplementation(() => {
    throw new Error('parse failure');
  });
  await expect(fetchMastersFromApi()).rejects.toThrow('parse failure');
});

describe('fetchHelpers (direct tests)', () => {
  it('normalizeRawCsvResponse handles arrays, strings, objects and unknowns', () => {
    const real = jest.requireActual('../src/services/fetchHelpers');
    expect(real.normalizeRawCsvResponse(['a', 'b'])).toEqual(['a', 'b']);
    expect(real.normalizeRawCsvResponse('x\n\ny\r\n')).toEqual(['x', 'y']);
    expect(real.normalizeRawCsvResponse({ records: ['r1', 'r2'] })).toEqual(['r1', 'r2']);
    expect(real.normalizeRawCsvResponse({ data: ['d1'] })).toEqual(['d1']);
    expect(real.normalizeRawCsvResponse({ csv: 'c1\nc2\n' })).toEqual(['c1', 'c2']);
    expect(real.normalizeRawCsvResponse(123 as any)).toBeUndefined();
  });

  it('fetchCsvModels single page returns mapped models', async () => {
    const real = jest.requireActual('../src/services/fetchHelpers');

    // arrange mocks (use the file-scoped jest.fn() helpers)
    createSqlQueryConfig.mockImplementation(() => ({ q: 1 }));
    createApiPayload.mockImplementation((p: any) => p);
    makeDataApiCall.mockResolvedValue(['Id,Name', '1,one']);
    parseCsvToDtos.mockImplementation(() => [{ Id: '1' }]);

    const opts = {
      queryName: 'q',
      tableName: 't',
      columns: [],
      headerMapping: {},
      rowToDto: (r: any) => ({ Id: r.Id }),
      mapDtoToModel: (d: any) => ({ id: d.Id }),
      paginate: false
    } as any;

    const res = await real.fetchCsvModels(opts);
    expect(res).toEqual([{ id: '1' }]);
    expect(makeDataApiCall).toHaveBeenCalled();
  });

  it('fetchCsvModels paginates and combines pages', async () => {
    const real = jest.requireActual('../src/services/fetchHelpers');

    createSqlQueryConfig.mockImplementation(() => ({ }));
    createApiPayload.mockImplementation((p: any) => p);
    makeDataApiCall
      .mockResolvedValueOnce(['H', 'r1', 'r2'])
      .mockResolvedValueOnce(['H', 'r3']);

    parseCsvToDtos.mockImplementation((csvCombined: string[]) =>
      csvCombined.slice(1).map((_, i) => ({ Id: String(i + 1) }))
    );

    const opts = {
      queryName: 'q',
      tableName: 't',
      columns: [],
      headerMapping: {},
      rowToDto: (r: any) => r,
      mapDtoToModel: (d: any) => ({ id: d.Id }),
      paginate: true,
      pageSize: 2
    } as any;

    const res = await real.fetchCsvModels(opts);
    expect(res).toEqual([{ id: '1' }, { id: '2' }, { id: '3' }]);
  });

  it('fetchCsvModels returns empty array when API returns no data (single page)', async () => {
    const real = jest.requireActual('../src/services/fetchHelpers');
    createSqlQueryConfig.mockImplementation(() => ({}));
    createApiPayload.mockImplementation((p: any) => p);
    makeDataApiCall.mockResolvedValueOnce([]);

    const opts = {
      queryName: 'q',
      tableName: 't',
      columns: [],
      headerMapping: {},
      rowToDto: (r: any) => r,
      mapDtoToModel: (d: any) => ({ id: d.Id }),
      paginate: false
    } as any;

    const res = await real.fetchCsvModels(opts);
    expect(res).toEqual([]);
  });

  it('normalizeRawCsvResponse returns undefined for plain objects without data', () => {
    const real = jest.requireActual('../src/services/fetchHelpers');
    expect(real.normalizeRawCsvResponse({})).toBeUndefined();
  });

  it('fetchCsvModels (paginate) returns empty when API returns non-array / missing data', async () => {
    const real = jest.requireActual('../src/services/fetchHelpers');

    createSqlQueryConfig.mockImplementation(() => ({}));
    createApiPayload.mockImplementation((p: any) => p);

    // If API returns a non-array that normalizeRawCsvResponse can't convert, loop breaks and returns []
    makeDataApiCall.mockResolvedValueOnce(123);

    const opts = {
      queryName: 'q',
      tableName: 't',
      columns: [],
      headerMapping: {},
      rowToDto: (r: any) => r,
      mapDtoToModel: (d: any) => ({ id: d.Id }),
      paginate: true,
      pageSize: 2
    } as any;

    const res = await real.fetchCsvModels(opts);
    expect(res).toEqual([]);
  });

  it('fetchCsvModels (paginate) returns empty when only header is returned (no rows accumulated)', async () => {
    const real = jest.requireActual('../src/services/fetchHelpers');

    createSqlQueryConfig.mockImplementation(() => ({}));
    createApiPayload.mockImplementation((p: any) => p);

    // Simulate API returning header-only (no rows)
    makeDataApiCall.mockResolvedValueOnce(['HEADER']);

    const opts = {
      queryName: 'q',
      tableName: 't',
      columns: [],
      headerMapping: {},
      rowToDto: (r: any) => r,
      mapDtoToModel: (d: any) => ({ id: d.Id }),
      paginate: true,
      pageSize: 10
    } as any;

    const res = await real.fetchCsvModels(opts);
    expect(res).toEqual([]);
  });
});
