import { jest } from '@jest/globals';

// Mock the executeSqlApi module which is dynamically imported by the function under test
jest.mock('../../src/services/executeSqlApi', () => ({
  executeSqlQueriesPayload: jest.fn(),
}));

// commonApp/apiServiceUtils is mapped to __mocks__/commonApp in the app jest config
import { parseCsvToDtos, createApiPayload } from 'commonApp/apiServiceUtils';

describe('executeCommonApiFetch', () => {
  const svcPath = '../../src/utils/commonApiFetch';
  const mockedExecApi = require('../../src/services/executeSqlApi');

  const baseConfig = {
    tableName: 'myTable',
    columns: [],
    searchFilter: {},
    headerMapping: {},
    dtoTransform: (r: any) => r,
    modelMap: (d: any) => ({ mapped: d }),
    operationName: 'OP'
  } as any;

  beforeEach(() => {
    jest.clearAllMocks();
    process.env.REACT_APP_DATA_API_URL = 'http://localhost';
  });

  afterEach(() => {
    delete process.env.REACT_APP_DATA_API_URL;
  });

  test('returns [] when REACT_APP_DATA_API_URL missing', async () => {
    delete process.env.REACT_APP_DATA_API_URL;
    const { executeCommonApiFetch } = await import(svcPath);
    const res = await executeCommonApiFetch(baseConfig);
    expect(res).toEqual([]);
  });

  test('handles csvData response and returns mapped models', async () => {
    const { executeCommonApiFetch } = await import(svcPath);

    // prepare a root with csvData (header + one row)
    const root = {
      data: [
        { key: 'myTable', value: { csvData: ['id,name', '1,One'] } }
      ]
    };

    mockedExecApi.executeSqlQueriesPayload.mockResolvedValue(root);

    const res = await executeCommonApiFetch(baseConfig);

    // parseCsvToDtos mock should have been used (returns mapped rows via dtoTransform)
    expect(parseCsvToDtos).toHaveBeenCalled();
    expect(res).toBeInstanceOf(Array);
    expect(res.length).toBeGreaterThan(0);
    expect(res[0]).toHaveProperty('mapped');
  });

  test('handles data.records response', async () => {
    const { executeCommonApiFetch } = await import(svcPath);

    const root = { data: [{ key: 'myTable', value: { records: [{ a: 1 }, { a: 2 }] } }] };
    mockedExecApi.executeSqlQueriesPayload.mockResolvedValue(root);

    const res = await executeCommonApiFetch({ ...baseConfig, dtoTransform: (r: any) => r, modelMap: (d: any) => ({ v: d.a }) });

    expect(res).toEqual([{ v: 1 }, { v: 2 }]);
  });

  test('handles value as array response', async () => {
    const { executeCommonApiFetch } = await import(svcPath);

    const root = { data: [{ key: 'myTable', value: [{ x: 9 }, { x: 10 }] }] };
    mockedExecApi.executeSqlQueriesPayload.mockResolvedValue(root);

    const res = await executeCommonApiFetch({ ...baseConfig, dtoTransform: (r: any) => r, modelMap: (d: any) => ({ x2: d.x * 2 }) });

    expect(res).toEqual([{ x2: 18 }, { x2: 20 }]);
  });

  test('handles fallback sqlResults and results and records shapes', async () => {
    const { executeCommonApiFetch } = await import(svcPath);

    // sqlResults shape
    mockedExecApi.executeSqlQueriesPayload.mockResolvedValue({ sqlResults: [{ records: [{ k: 1 }] }] });
    let res = await executeCommonApiFetch({ ...baseConfig, dtoTransform: (r: any) => r, modelMap: (d: any) => ({ k: d.k }) });
    expect(res).toEqual([{ k: 1 }]);

    // results shape
    mockedExecApi.executeSqlQueriesPayload.mockResolvedValue({ results: [{ records: [{ r: 2 }] }] });
    res = await executeCommonApiFetch({ ...baseConfig, dtoTransform: (r: any) => r, modelMap: (d: any) => ({ r: d.r }) });
    expect(res).toEqual([{ r: 2 }]);

    // top-level records
    mockedExecApi.executeSqlQueriesPayload.mockResolvedValue({ records: [{ t: 3 }] });
    res = await executeCommonApiFetch({ ...baseConfig, dtoTransform: (r: any) => r, modelMap: (d: any) => ({ t: d.t }) });
    expect(res).toEqual([{ t: 3 }]);
  });

  test('returns [] when executeSqlApi throws (no response)', async () => {
    const { executeCommonApiFetch } = await import(svcPath);

    const error = new Error('network');
    mockedExecApi.executeSqlQueriesPayload.mockRejectedValue(error);

    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const res = await executeCommonApiFetch(baseConfig);
    expect(res).toEqual([]);
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  test('returns [] when executeSqlApi throws with response (axios style)', async () => {
    const { executeCommonApiFetch } = await import(svcPath);

    const err = { message: 'fail', response: { data: { msg: 'bad' }, status: 500 } };
    mockedExecApi.executeSqlQueriesPayload.mockRejectedValue(err);

    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const res = await executeCommonApiFetch(baseConfig);
    expect(res).toEqual([]);
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  test('createApiPayload is used to build payload', async () => {
    const { executeCommonApiFetch } = await import(svcPath);

    mockedExecApi.executeSqlQueriesPayload.mockResolvedValue({ data: [] });

    await executeCommonApiFetch(baseConfig);
    expect(createApiPayload).toHaveBeenCalled();
  });
});
