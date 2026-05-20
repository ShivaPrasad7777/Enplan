import '../../jest.setup';

jest.mock('commonApp/apiServiceUtils', () => ({
  makeDataApiCall: jest.fn(),
  parseCsvToDtos: jest.fn(),
  createSqlQueryConfig: jest.fn(),
  createApiPayload: jest.fn(),
}));

const apiUtils = require('commonApp/apiServiceUtils');

import { fetchMastersByGroup } from '../../src/services/masterLookupService';

describe('masterLookupService.fetchMastersByGroup', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('returns mapped models when csv data present and no group filter', async () => {
    // makeDataApiCall returns an array with header + 2 rows
    const csvData = [
      'header',
      { Id: '1', TableName: 'Users', GroupName: 'GroupA' },
      { Id: null, TableName: null, GroupName: null },
    ];

    // Implement parseCsvToDtos to call the mapper function passed in
    apiUtils.parseCsvToDtos.mockImplementation((data: any, header: any, mapper: any) => {
      return data.slice(1).map((row: any) => mapper(row));
    });

    apiUtils.makeDataApiCall.mockResolvedValue(csvData);
    apiUtils.createSqlQueryConfig.mockReturnValue({});
    apiUtils.createApiPayload.mockReturnValue({});

    const result = await fetchMastersByGroup(50);

    expect(apiUtils.createSqlQueryConfig).toHaveBeenCalled();
    expect(apiUtils.createApiPayload).toHaveBeenCalled();
    expect(apiUtils.makeDataApiCall).toHaveBeenCalled();

    expect(result).toHaveLength(2);
    expect(result[0]).toEqual({ id: '1', masterName: 'Users', group: 'GroupA' });
    // Nulls should be converted to empty strings/undefined per mapping
    expect(result[1]).toEqual({ id: '', masterName: '', group: undefined });
  });

  test('filters by groupName (case-insensitive, trimmed)', async () => {
    const csvData = [
      'header',
      { Id: '1', TableName: 'One', GroupName: 'GroupA' },
      { Id: '2', TableName: 'Two', GroupName: 'groupa' },
      { Id: '3', TableName: 'Three', GroupName: 'Other' },
    ];

    apiUtils.parseCsvToDtos.mockImplementation((data: any, header: any, mapper: any) => {
      return data.slice(1).map((row: any) => mapper(row));
    });
    apiUtils.makeDataApiCall.mockResolvedValue(csvData);

    const result = await fetchMastersByGroup(100, '  GROUPa  ');

    expect(result).toHaveLength(2);
    expect(result.map(r => r.id).sort()).toEqual(['1', '2']);
  });

  test('returns empty array when csvData is not an array or has insufficient rows', async () => {
    apiUtils.makeDataApiCall.mockResolvedValue('not-an-array');
    let res = await fetchMastersByGroup();
    expect(res).toEqual([]);

    apiUtils.makeDataApiCall.mockResolvedValue(['only-header']);
    res = await fetchMastersByGroup();
    expect(res).toEqual([]);
  });

  test('handles makeDataApiCall throwing an error and logs it', async () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    apiUtils.makeDataApiCall.mockRejectedValue(new Error('network failure'));

    const res = await fetchMastersByGroup();
    expect(res).toEqual([]);
    expect(spy).toHaveBeenCalledWith('[masterLookupService] fetchMastersByGroup failed', expect.any(Error));
    spy.mockRestore();
  });
});

export {};
