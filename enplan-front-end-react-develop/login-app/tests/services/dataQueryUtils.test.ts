import axios from 'axios';
import { createSqlQueryConfig, createApiPayload } from 'commonApp/apiServiceUtils';
import * as apiResponseUtils from '../../src/services/apiResponseUtils';
import { queryUserManagementByEmail } from '../../src/services/dataQueryUtils';

jest.mock('axios');
jest.mock('commonApp/apiServiceUtils', () => ({
  createSqlQueryConfig: jest.fn(),
  createApiPayload: jest.fn(),
}));

jest.mock('../../src/services/apiResponseUtils', () => ({
  getDataApiUrl: jest.fn(),
  extractRecordsFromRoot: jest.fn(),
}));

describe('queryUserManagementByEmail', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns records when response has data and extractor returns array', async () => {
    (createSqlQueryConfig as jest.Mock).mockReturnValue({ q: 'cfg' });
    (createApiPayload as jest.Mock).mockReturnValue({ payload: true });
    (apiResponseUtils.getDataApiUrl as unknown as jest.Mock).mockReturnValue('http://api');
    (axios.post as unknown as jest.Mock).mockResolvedValue({ data: { root: 'x' } });
    (apiResponseUtils.extractRecordsFromRoot as unknown as jest.Mock).mockReturnValue([{ id: 1 }]);

    const cols = ['id', 'emailid'];
    const result = await queryUserManagementByEmail(cols, 'me@test.com');

    expect(createSqlQueryConfig).toHaveBeenCalledWith('user_management', 'user_management', cols, expect.any(Object), []);
    expect(createApiPayload).toHaveBeenCalledWith([{ q: 'cfg' }]);
    expect(axios.post).toHaveBeenCalledWith('http://api', { payload: true });
    expect(result).toEqual([{ id: 1 }]);
  });

  it('returns null when response is undefined and extractor returns undefined (edge case)', async () => {
    (createSqlQueryConfig as jest.Mock).mockReturnValue({ q: 'cfg2' });
    (createApiPayload as jest.Mock).mockReturnValue({ p: 2 });
    (apiResponseUtils.getDataApiUrl as unknown as jest.Mock).mockReturnValue('http://api2');
    (axios.post as unknown as jest.Mock).mockResolvedValue(undefined);
    (apiResponseUtils.extractRecordsFromRoot as unknown as jest.Mock).mockReturnValue(undefined);

    const result = await queryUserManagementByEmail(['c'], null as any);
    expect(result).toBeNull();

    // ensure the email was converted to a string for the filter value
    const cfgCallArgs = (createSqlQueryConfig as jest.Mock).mock.calls[0];
    const filtersArg = cfgCallArgs[3];
    expect(filtersArg.filters[0].value).toBe('null');
  });

  it('returns empty array when extractor returns empty array and forwards orderBy', async () => {
    (createSqlQueryConfig as jest.Mock).mockReturnValue({ q: 'cfg3' });
    (createApiPayload as jest.Mock).mockReturnValue({ p: 3 });
    (apiResponseUtils.getDataApiUrl as unknown as jest.Mock).mockReturnValue('http://api3');
    (axios.post as unknown as jest.Mock).mockResolvedValue({ data: null });
    (apiResponseUtils.extractRecordsFromRoot as unknown as jest.Mock).mockReturnValue([]);

    const orderBy = [{ col: 'a' }];
    const result = await queryUserManagementByEmail([], 'x', orderBy as any);

    expect(result).toEqual([]);
    expect(createSqlQueryConfig).toHaveBeenCalledWith('user_management', 'user_management', [], expect.any(Object), orderBy);
  });
});
