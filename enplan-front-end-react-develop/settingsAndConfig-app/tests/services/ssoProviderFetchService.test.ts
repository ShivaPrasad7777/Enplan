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

import { fetchSsoProvidersFromApi } from '../../src/services/ssoProviderFetchService';
import * as apiUtils from 'commonApp/apiServiceUtils';
import * as fetchHelper from '../../src/services/fetchServiceHelper';

describe('ssoProviderFetchService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('parses CSV rows and maps truthy boolean representations to true', async () => {
    const csvRows = [
      { provider_id: 1, name: 'A', description: 'desc A', is_active: true, is_enable: '1', created_at: '2020-01-01', updated_at: '2020-01-02' },
      { provider_id: '2', name: 'B', is_active: 'TRUE', is_enable: 'true', created_at: '', updated_at: '' },
      { provider_id: null, name: 'C', is_active: '1', is_enable: true },
    ];

    (fetchHelper.executeQueryAndParse as unknown as jest.Mock).mockImplementationOnce(
      (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap?: any) => {
        return parseCsvAndMap ? parseCsvAndMap(csvRows as any) : [];
      }
    );

    const models = await fetchSsoProvidersFromApi();

    expect(models).toHaveLength(3);
    expect(models[0]).toMatchObject({ provider_id: '1', name: 'A', description: 'desc A', is_active: true, is_enable: true });
    expect(models[1]).toMatchObject({ provider_id: '2', name: 'B', description: undefined, is_active: true, is_enable: true });
    expect(models[2]).toMatchObject({ provider_id: '', name: 'C', description: undefined, is_active: true, is_enable: true });

    expect((apiUtils.createSqlQueryConfig as unknown as jest.Mock).mock.calls.length).toBeGreaterThan(0);
  });

  it('parses falsy boolean representations to false', async () => {
    const csvRows = [
      { provider_id: '10', name: 'X', is_active: false, is_enable: '0' },
      { provider_id: '11', name: 'Y', is_active: 'false', is_enable: 'FALSE' },
      { provider_id: '12', name: 'Z', is_active: null, is_enable: undefined },
    ];

    (fetchHelper.executeQueryAndParse as unknown as jest.Mock).mockImplementationOnce(
      (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap?: any) => {
        return parseCsvAndMap ? parseCsvAndMap(csvRows as any) : [];
      }
    );

    const models = await fetchSsoProvidersFromApi();
    expect(models.map((m) => m.is_active)).toEqual([false, false, false]);
    expect(models.map((m) => m.is_enable)).toEqual([false, false, false]);
  });

  it('returns empty array when csvData is empty', async () => {
    (fetchHelper.executeQueryAndParse as unknown as jest.Mock).mockImplementationOnce(
      (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap?: any) => {
        return parseCsvAndMap ? parseCsvAndMap([]) : [];
      }
    );

    const models = await fetchSsoProvidersFromApi();
    expect(models).toEqual([]);
  });

  it('uses mapRecordsToModels when records path is used', async () => {
    const records = [
      { provider_id: '100', name: 'R', description: 'rec', is_active: false, is_enable: true, created_at: 'a', updated_at: 'b' },
    ];

    (fetchHelper.executeQueryAndParse as unknown as jest.Mock).mockImplementationOnce(
      (_queryConfig: any, _key: any, mapRecordsToModels: any) => {
        return mapRecordsToModels(records as any);
      }
    );

    const models = await fetchSsoProvidersFromApi();
    expect(models).toHaveLength(1);
    expect(models[0]).toMatchObject({ provider_id: '100', name: 'R', description: 'rec', is_active: false, is_enable: true });
  });

  it('handles missing name property by falling back to empty string', async () => {
    const csvRows = [
      { provider_id: '200', description: 'no name', is_active: 'true', is_enable: '0' },
    ];

    (fetchHelper.executeQueryAndParse as unknown as jest.Mock).mockImplementationOnce(
      (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap?: any) => {
        return parseCsvAndMap ? parseCsvAndMap(csvRows as any) : [];
      }
    );

    const models = await fetchSsoProvidersFromApi();
    expect(models).toHaveLength(1);
    expect(models[0]).toMatchObject({ provider_id: '200', name: '', description: 'no name', is_active: true, is_enable: false });
  });
});
