/* eslint-disable @typescript-eslint/no-var-requires */
jest.mock('commonApp/apiServiceUtils', () => ({
  parseCsvToDtos: jest.fn(),
  createSqlQueryConfig: jest.fn(() => ({ mocked: 'queryConfig' })),
}));

jest.mock('../../src/services/fetchServiceHelper', () => ({
  executeQueryAndParse: jest.fn(),
}));

import { fetchEmailGatewayCredentialsFromApi } from '../../src/services/emailGatewayCredentialsFetchService';

const apiUtils = require('commonApp/apiServiceUtils');
const fetchHelper = require('../../src/services/fetchServiceHelper');

describe('emailGatewayCredentialsFetchService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});

    // Default parseCsvToDtos implementation for tests: call rowParser for each provided row-like object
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
      { id: '1', gateway_name: 'G', client_id: 'C', idp_url: '', api_token: 't', from_email: 'a@b', is_active: 'true', created_at: 'c', updated_at: 'u' },
    ];

    (fetchHelper.executeQueryAndParse as jest.Mock).mockResolvedValue(sampleModels);

    const result = await fetchEmailGatewayCredentialsFromApi();

    expect(apiUtils.createSqlQueryConfig).toHaveBeenCalledWith(
      'email_gateway_credentials',
      'email_gateway_credentials',
      expect.any(Array),
      expect.any(Object)
    );

    expect(fetchHelper.executeQueryAndParse).toHaveBeenCalledTimes(1);
    const callArgs = (fetchHelper.executeQueryAndParse as jest.Mock).mock.calls[0];
    expect(callArgs[1]).toBe('email_gateway_credentials');
    expect(result).toEqual(sampleModels);
  });

  test('parseAndMapData maps various inputs to stringified model fields', async () => {
    (fetchHelper.executeQueryAndParse as jest.Mock).mockImplementation(async (...args: any[]) => {
      const [, , , parseCsvAndMap] = args as [any, any, any, any];
      const csvRows = [
        { id: 1, gateway_name: 'G1', client_id: null, idp_url: undefined, api_token: 'tok1', from_email: 'u1@x', is_active: true, created_at: 1600000000, updated_at: null },
        { id: '2', gateway_name: 'G2', client_id: 'C2', idp_url: 'url', api_token: null, from_email: '', is_active: 'false', created_at: null, updated_at: 0 },
      ];
      return parseCsvAndMap(csvRows);
    });

    const result = await fetchEmailGatewayCredentialsFromApi();

    expect(result).toHaveLength(2);

    // first row: values should be stringified, null -> '' then String('') === ''
    expect(result[0].id).toBe('1');
    expect(result[0].gateway_name).toBe('G1');
    expect(result[0].client_id).toBe('');
    expect(result[0].idp_url).toBe('');
    expect(result[0].api_token).toBe('tok1');
    expect(result[0].from_email).toBe('u1@x');
    expect(result[0].is_active).toBe('true');
    expect(result[0].created_at).toBe('1600000000');
    expect(result[0].updated_at).toBe('');

    // second row: already strings or nulls
    expect(result[1].id).toBe('2');
    expect(result[1].gateway_name).toBe('G2');
    expect(result[1].client_id).toBe('C2');
    expect(result[1].api_token).toBe('');
    expect(result[1].is_active).toBe('false');
    expect(result[1].updated_at).toBe('0');
  });

  test('parseAndMapData handles empty csv data returning empty array', async () => {
    (fetchHelper.executeQueryAndParse as jest.Mock).mockImplementation(async (...args: any[]) => {
      const [, , , parseCsvAndMap] = args as [any, any, any, any];
      return parseCsvAndMap([]);
    });

    const result = await fetchEmailGatewayCredentialsFromApi();
    expect(result).toEqual([]);
  });
});
