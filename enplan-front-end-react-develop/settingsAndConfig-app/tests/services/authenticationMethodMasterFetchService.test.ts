/* eslint-disable @typescript-eslint/no-var-requires */
jest.mock('commonApp/apiServiceUtils', () => ({
  parseCsvToDtos: jest.fn(),
  createSqlQueryConfig: jest.fn(() => ({ mocked: 'queryConfig' })),
}));

jest.mock('../../src/services/fetchServiceHelper', () => ({
  executeQueryAndParse: jest.fn(),
}));

import { fetchAuthenticationMethodMastersFromApi } from '../../src/services/authenticationMethodMasterFetchService';

const apiUtils = require('commonApp/apiServiceUtils');
const fetchHelper = require('../../src/services/fetchServiceHelper');

describe('authenticationMethodMasterFetchService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
    // default parseCsvToDtos implementation: call rowParser for each row
    (apiUtils.parseCsvToDtos as jest.Mock).mockImplementation((csvData: any[], _header: any, rowParser: any) => {
      if (!Array.isArray(csvData) || csvData.length === 0) return [];
      return csvData.map((r: any) => rowParser(r));
    });
  });

  afterEach(() => {
    (console.log as jest.Mock).mockRestore?.();
    (console.error as jest.Mock).mockRestore?.();
  });

  test('constructs query config and delegates to executeQueryAndParse', async () => {
    const sampleModels = [
      { id: '1', method_name: 'm1', description: 'd1', is_active: true, is_enable: false },
    ];

    (fetchHelper.executeQueryAndParse as jest.Mock).mockResolvedValue(sampleModels);

    const result = await fetchAuthenticationMethodMastersFromApi();

    expect(apiUtils.createSqlQueryConfig).toHaveBeenCalledWith(
      'authentication_method_master',
      'authentication_method_master',
      expect.any(Array),
      expect.any(Object)
    );

    expect(fetchHelper.executeQueryAndParse).toHaveBeenCalledTimes(1);
    const callArgs = (fetchHelper.executeQueryAndParse as jest.Mock).mock.calls[0];
    expect(callArgs[1]).toBe('authentication_method_master');
    expect(result).toEqual(sampleModels);
  });

  test('parseAndMapData parses booleans and maps DTOs to models correctly', async () => {
    (fetchHelper.executeQueryAndParse as jest.Mock).mockImplementation(async (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap: any) => {
      const csvRows = [
        { id: 1, method_name: 'A', description: null, is_active: 'true', is_enable: '1' },
        { id: 2, method_name: 'B', description: 'desc', is_active: 'false', is_enable: '0' },
        { id: 3, method_name: 'C', is_active: true, is_enable: false },
        { id: 4, method_name: 'D', is_active: undefined, is_enable: null },
        { id: 5, method_name: 'E', is_active: ' TRUE ', is_enable: '0' },
        { id: 6, method_name: 'F', is_active: '1', is_enable: 'no' },
      ];
        return parseCsvAndMap(csvRows);
    });

    const result = await fetchAuthenticationMethodMastersFromApi();

    expect(result).toHaveLength(6);

    expect(result[0]).toEqual({ id: '1', method_name: 'A', description: undefined, is_active: true, is_enable: true });
    expect(result[1]).toEqual({ id: '2', method_name: 'B', description: 'desc', is_active: false, is_enable: false });
    expect(result[2]).toEqual({ id: '3', method_name: 'C', description: undefined, is_active: true, is_enable: false });
    expect(result[3]).toEqual({ id: '4', method_name: 'D', description: undefined, is_active: false, is_enable: false });
    expect(result[4].is_active).toBe(true);
    expect(result[5].is_active).toBe(true);
    expect(result[5].is_enable).toBe(false);
  });

  test('parseAndMapData handles empty csv data returning empty array', async () => {
    (fetchHelper.executeQueryAndParse as jest.Mock).mockImplementation(async (_q: any, _k: any, _m: any, parseCsvAndMap: any) => {
      return parseCsvAndMap([]);
    });

    const result = await fetchAuthenticationMethodMastersFromApi();
    expect(result).toEqual([]);
  });
});
