/* eslint-disable @typescript-eslint/no-var-requires */
jest.mock('commonApp/apiServiceUtils', () => ({
  parseCsvToDtos: jest.fn(),
  createSqlQueryConfig: jest.fn(() => ({ mocked: 'queryConfig' })),
}));

jest.mock('../../src/services/fetchServiceHelper', () => ({
  executeQueryAndParse: jest.fn(),
}));

import { fetchSmsGatewayCredentialsFromApi } from '../../src/services/smsGatewayCredentialsFetchService';

const apiUtils = require('commonApp/apiServiceUtils');
const fetchHelper = require('../../src/services/fetchServiceHelper');

describe('smsGatewayCredentialsFetchService', () => {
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
      { id: '1', gateway_name: 'G', account_sid: 'A', auth_token: 'T', phone_number: 'P', api_key: 'K', api_secret: 'S', brand_name: 'B', sender_id: 'SID', is_active: 'true', created_at: 'c', updated_at: 'u' },
    ];

    (fetchHelper.executeQueryAndParse as jest.Mock).mockResolvedValue(sampleModels);

    const result = await fetchSmsGatewayCredentialsFromApi();

    expect(apiUtils.createSqlQueryConfig).toHaveBeenCalledWith(
      'sms_gateway_credentials',
      'sms_gateway_credentials',
      expect.any(Array),
      expect.any(Object)
    );

    expect(fetchHelper.executeQueryAndParse).toHaveBeenCalledTimes(1);
    const callArgs = (fetchHelper.executeQueryAndParse as jest.Mock).mock.calls[0];
    expect(callArgs[1]).toBe('sms_gateway_credentials');
    // ensure the transform and parser functions were passed
    expect(typeof callArgs[2]).toBe('function');
    expect(typeof callArgs[3]).toBe('function');
    expect(result).toEqual(sampleModels);
  });

  test('parseAndMapData maps various inputs to stringified model fields and handles null/undefined', async () => {
    (fetchHelper.executeQueryAndParse as jest.Mock).mockImplementation(async (...args: any[]) => {
      const [, , , parseCsvAndMap] = args as [any, any, any, any];
      const csvRows = [
        { id: 1, gateway_name: 'G1', account_sid: null, auth_token: undefined, phone_number: 12345, api_key: null, api_secret: undefined, brand_name: null, sender_id: 'S1', is_active: true, created_at: 1600000000, updated_at: null },
        { id: '2', gateway_name: 'G2', account_sid: 'A2', auth_token: 'T2', phone_number: null, api_key: 'K2', api_secret: 'S2', brand_name: 'BrandX', sender_id: null, is_active: 'false', created_at: null, updated_at: 0 },
      ];
      return parseCsvAndMap(csvRows);
    });

    const result = await fetchSmsGatewayCredentialsFromApi();

    expect(result).toHaveLength(2);

    // first row: numeric and null values stringified or turned into '' / undefined for brand_name
    expect(result[0].id).toBe('1');
    expect(result[0].gateway_name).toBe('G1');
    expect(result[0].account_sid).toBe('');
    expect(result[0].auth_token).toBe('');
    expect(result[0].phone_number).toBe('12345');
    expect(result[0].api_key).toBe('');
    expect(result[0].api_secret).toBe('');
    expect(result[0].brand_name).toBeUndefined();
    expect(result[0].sender_id).toBe('S1');
    expect(result[0].is_active).toBe('true');
    expect(result[0].created_at).toBe('1600000000');
    expect(result[0].updated_at).toBe('');

    // second row: mixture of strings and nulls
    expect(result[1].id).toBe('2');
    expect(result[1].gateway_name).toBe('G2');
    expect(result[1].account_sid).toBe('A2');
    expect(result[1].auth_token).toBe('T2');
    expect(result[1].phone_number).toBe('');
    expect(result[1].api_key).toBe('K2');
    expect(result[1].api_secret).toBe('S2');
    expect(result[1].brand_name).toBe('BrandX');
    expect(result[1].sender_id).toBe('');
    expect(result[1].is_active).toBe('false');
    expect(result[1].created_at).toBe('');
    expect(result[1].updated_at).toBe('0');
  });

  test('parseAndMapData handles empty csv data returning empty array', async () => {
    (fetchHelper.executeQueryAndParse as jest.Mock).mockImplementation(async (...args: any[]) => {
      const [, , , parseCsvAndMap] = args as [any, any, any, any];
      return parseCsvAndMap([]);
    });

    const result = await fetchSmsGatewayCredentialsFromApi();
    expect(result).toEqual([]);
  });

  test('mapRecordsToModels logs mapped models and returns correct models', async () => {
    (fetchHelper.executeQueryAndParse as jest.Mock).mockImplementation(async (...args: any[]) => {
      const [, , mapRecords] = args as [any, any, any, any];
      const records = [
        { id: '9', gateway_name: 'G9', account_sid: 'A9', auth_token: 'T9', phone_number: 'P9', api_key: 'K9', api_secret: 'S9', brand_name: 'B9', sender_id: 'SID9', is_active: 'true', created_at: 'c9', updated_at: 'u9' },
      ];
      return mapRecords(records);
    });

    const result = await fetchSmsGatewayCredentialsFromApi();
    expect(result).toHaveLength(1);
    expect((console.log as jest.Mock).mock.calls.some((c: any[]) => c.join('').includes('Mapped models'))).toBe(true);
    expect(result[0].id).toBe('9');
    expect(result[0].gateway_name).toBe('G9');
  });

  test('parseAndMapData handles parseCsvToDtos returning dtos directly and empty-string values', async () => {
    // make parseCsvToDtos return dtos directly (skipping row parser path)
    (apiUtils.parseCsvToDtos as jest.Mock).mockImplementationOnce((_csvData: any, _header: any, _rowParser: any) => {
      return [
        { id: '', gateway_name: '', account_sid: '', auth_token: '', phone_number: '', api_key: '', api_secret: '', brand_name: '', sender_id: '', is_active: '', created_at: '', updated_at: undefined },
      ];
    });

    (fetchHelper.executeQueryAndParse as jest.Mock).mockImplementationOnce(async (...args: any[]) => {
      const [, , , parseCsvAndMap] = args as [any, any, any, any];
      return parseCsvAndMap([{ dummy: 'row' }]);
    });

    const result = await fetchSmsGatewayCredentialsFromApi();
    expect(result).toHaveLength(1);
    // brand_name was empty string - should remain empty string (not undefined)
    expect(result[0].brand_name).toBe('');
    // updated_at was undefined in the dto -> stays undefined when parseCsvToDtos returns DTOs directly
    expect(result[0].updated_at).toBeUndefined();
  });

  test('parseAndMapData handles undefined id/gateway_name/is_active branches', async () => {
    (fetchHelper.executeQueryAndParse as jest.Mock).mockImplementationOnce(async (...args: any[]) => {
      const [, , , parseCsvAndMap] = args as [any, any, any, any];
      const csvRows = [
        { /* all fields missing */ },
        { id: undefined, gateway_name: undefined, is_active: undefined },
        { id: 5, gateway_name: 'G5', is_active: false },
      ];
      return parseCsvAndMap(csvRows);
    });

    const result = await fetchSmsGatewayCredentialsFromApi();
    // first two rows should stringify missing values to '' for most fields
    expect(result[0].id).toBe('');
    expect(result[0].gateway_name).toBe('');
    expect(result[0].is_active).toBe('');

    expect(result[1].id).toBe('');
    expect(result[1].gateway_name).toBe('');
    expect(result[1].is_active).toBe('');

    // third row: numeric id and boolean false stringified
    expect(result[2].id).toBe('5');
    expect(result[2].gateway_name).toBe('G5');
    expect(result[2].is_active).toBe('false');
  });
});
