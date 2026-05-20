import fetchEnabledSsoProviders, { fetchSsoProvidersFromApi } from '../../src/services/ssoProviderService';
import * as apiUtils from 'commonApp/apiServiceUtils';

jest.mock('commonApp/apiServiceUtils', () => ({
  makeDataApiCall: jest.fn(),
  parseCsvToDtos: jest.fn(),
  createSqlQueryConfig: jest.fn(),
  createApiPayload: jest.fn(),
}));

const mockedApi = apiUtils as unknown as {
  makeDataApiCall: jest.Mock<any, any>;
  parseCsvToDtos: jest.Mock<any, any>;
  createSqlQueryConfig: jest.Mock<any, any>;
  createApiPayload: jest.Mock<any, any>;
};

describe('ssoProviderService', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockedApi.createApiPayload.mockReturnValue({});
  });

  test('fetchEnabledSsoProviders returns false when API returns only header', async () => {
    mockedApi.makeDataApiCall.mockResolvedValue(['Id,Name']);

    const result = await fetchEnabledSsoProviders('http://api');

    expect(result).toBe(false);
    expect(mockedApi.createSqlQueryConfig).toHaveBeenCalledWith('sso_provider', 'sso_provider', expect.any(Array), expect.any(Object), expect.any(Array));
    expect(mockedApi.createApiPayload).toHaveBeenCalled();
    expect(mockedApi.makeDataApiCall).toHaveBeenCalledWith(expect.anything(), 'http://api');
  });

  test('fetchEnabledSsoProviders returns true when API returns header + rows', async () => {
    mockedApi.makeDataApiCall.mockResolvedValue(['hdr', 'row1']);

    const result = await fetchEnabledSsoProviders();

    expect(result).toBe(true);
  });

  test('fetchSsoProvidersFromApi maps CSV dtos to models and logs result', async () => {
    const csv = ['hdr', 'row1'];
    mockedApi.makeDataApiCall.mockResolvedValue(csv);

    const dtos = [
      {
        Id: '1',
        Name: 'Provider A',
        Description: undefined,
        IsActive: 1,
        IsEnable: 0,
        CreatedAt: '2020-01-01',
        UpdatedAt: undefined,
      },
    ];

    mockedApi.parseCsvToDtos.mockImplementation((_csvData, _headerMap, rowMapper) => dtos.map(d => d as any));

    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

    const models = await fetchSsoProvidersFromApi('base');

    expect(models).toHaveLength(1);
    expect(models[0].id).toBe('1');
    expect(models[0].name).toBe('Provider A');
    expect(models[0].description).toBeUndefined();
    expect(models[0].isactive).toBeTruthy();
    expect(models[0].isenable).toBeFalsy();
    expect(models[0].createdat).toBe('2020-01-01');

    expect(logSpy).toHaveBeenCalledWith(expect.stringContaining('Mapped SSO provider models from API data:'), models);
    logSpy.mockRestore();
  });

  test('fetchSsoProvidersFromApi returns empty array when API returns non-array or too few rows', async () => {
    mockedApi.makeDataApiCall.mockResolvedValue(null);
    const res1 = await fetchSsoProvidersFromApi();
    expect(res1).toEqual([]);

    mockedApi.makeDataApiCall.mockResolvedValue([]);
    const res2 = await fetchSsoProvidersFromApi();
    expect(res2).toEqual([]);
  });

  test('fetchSsoProvidersFromApi propagates errors from parseCsvToDtos', async () => {
    mockedApi.makeDataApiCall.mockResolvedValue(['hdr', 'row']);
    mockedApi.parseCsvToDtos.mockImplementation(() => {
      throw new Error('parse error');
    });

    await expect(fetchSsoProvidersFromApi()).rejects.toThrow('parse error');
  });
});
