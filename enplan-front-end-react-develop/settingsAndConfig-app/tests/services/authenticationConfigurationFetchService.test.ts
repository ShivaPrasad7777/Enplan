import { jest } from '@jest/globals';

// Mock common utilities before importing the service under test
jest.mock('commonApp/apiServiceUtils', () => ({
  parseCsvToDtos: jest.fn((csvData: any[], _headerMapping: any, rowParser: any) => csvData.map((r) => rowParser(r))),
  createSqlQueryConfig: jest.fn((...args: any[]) => ({ mocked: true, args })),
}));

// Mock fetchServiceHelper (the module imported relatively by the service file)
jest.mock('../../src/services/fetchServiceHelper', () => ({
  executeQueryAndParse: jest.fn(),
}));

import { fetchAuthenticationConfigurationsFromApi } from '../../src/services/authenticationConfigurationFetchService';
import * as apiUtils from 'commonApp/apiServiceUtils';
import * as fetchHelper from '../../src/services/fetchServiceHelper';

describe('authenticationConfigurationFetchService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('parses CSV rows and maps to models (boolean and string truthy values)', async () => {
    // Prepare csv-like rows as objects (our parseCsvToDtos mock will treat them as already-parsed rows)
    const csvRows = [
      { id: '1', AuthenticationType: 'A', Description: 'desc A', isConfigure: true },
      { id: '2', AuthenticationType: 'B', Description: undefined, isConfigure: '1' },
      { id: '3', AuthenticationType: 'C', isConfigure: 'TRUE' },
      { id: '4', AuthenticationType: 'D', Description: '', isConfigure: 'true' },
      { id: '5', AuthenticationType: 'E', Description: 'desc E', isConfigure: 1 },
    ];

    // Make executeQueryAndParse call the parseCsvAndMap function that the service passes
    (fetchHelper.executeQueryAndParse as unknown as jest.Mock).mockImplementationOnce(
      (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap?: any) => {
        if (!parseCsvAndMap) return [];
        return parseCsvAndMap(csvRows as any);
      }
    );

    const models = await fetchAuthenticationConfigurationsFromApi();

    expect(models).toHaveLength(5);
    expect(models[0]).toMatchObject({ id: '1', AuthenticationType: 'A', Description: 'desc A', isConfigure: true });
    expect(models[1]).toMatchObject({ id: '2', AuthenticationType: 'B', Description: undefined, isConfigure: true });
    expect(models[2]).toMatchObject({ id: '3', AuthenticationType: 'C', Description: undefined, isConfigure: true });
    expect(models[3]).toMatchObject({ id: '4', AuthenticationType: 'D', Description: '', isConfigure: true });
    expect(models[4]).toMatchObject({ id: '5', AuthenticationType: 'E', Description: 'desc E', isConfigure: true });

    // Ensure createSqlQueryConfig was called to build the query config
    expect((apiUtils.createSqlQueryConfig as unknown as jest.Mock).mock.calls.length).toBeGreaterThan(0);
  });

  it('parses different falsy boolean representations correctly', async () => {
    const csvRows = [
      { id: '10', AuthenticationType: 'X', isConfigure: false },
      { id: '11', AuthenticationType: 'Y', isConfigure: '0' },
      { id: '12', AuthenticationType: 'Z', isConfigure: 'false' },
      { id: '13', AuthenticationType: 'N', isConfigure: null },
      { id: '14', AuthenticationType: 'M', isConfigure: undefined },
    ];

    (fetchHelper.executeQueryAndParse as unknown as jest.Mock).mockImplementationOnce(
      (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap?: any) => {
        return parseCsvAndMap ? parseCsvAndMap(csvRows as any) : [];
      }
    );

    const models = await fetchAuthenticationConfigurationsFromApi();

    expect(models.map((m) => m.isConfigure)).toEqual([false, false, false, false, false]);
  });

  it('returns empty array when csvData is empty', async () => {
    (fetchHelper.executeQueryAndParse as unknown as jest.Mock).mockImplementationOnce(
      (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap?: any) => {
        return parseCsvAndMap ? parseCsvAndMap([]) : [];
      }
    );

    const models = await fetchAuthenticationConfigurationsFromApi();
    expect(models).toEqual([]);
  });

  it('uses mapRecordsToModels when records path is used', async () => {
    const records = [
      { id: '100', AuthenticationType: 'R', Description: 'rec', isConfigure: false },
    ];

    // Simulate an executeQueryAndParse implementation that calls the mapRecordsToModels callback
    (fetchHelper.executeQueryAndParse as unknown as jest.Mock).mockImplementationOnce(
      (_queryConfig: any, _key: any, mapRecordsToModels: any) => {
        return mapRecordsToModels(records as any);
      }
    );

    const models = await fetchAuthenticationConfigurationsFromApi();
    expect(models).toHaveLength(1);
    expect(models[0]).toMatchObject({ id: '100', AuthenticationType: 'R', Description: 'rec', isConfigure: false });
  });
});
