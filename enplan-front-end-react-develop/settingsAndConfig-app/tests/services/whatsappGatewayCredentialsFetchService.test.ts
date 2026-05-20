import { jest } from '@jest/globals';

// Mock collaborators before importing the service module
jest.mock('commonApp/apiServiceUtils', () => ({
  parseCsvToDtos: jest.fn(),
  createSqlQueryConfig: jest.fn(),
}));

jest.mock('../../src/services/fetchServiceHelper', () => ({
  executeQueryAndParse: jest.fn(),
}));

jest.mock('../../src/services/fetchHelpers', () => ({
  makeRowMapper: jest.fn(),
}));

import * as svc from '../../src/services/whatsappGatewayCredentialsFetchService';
import { parseCsvToDtos, createSqlQueryConfig } from 'commonApp/apiServiceUtils';
import { executeQueryAndParse } from '../../src/services/fetchServiceHelper';
import { makeRowMapper } from '../../src/services/fetchHelpers';

const mockedParseCsvToDtos = parseCsvToDtos as unknown as jest.Mock;
const mockedCreateSqlQueryConfig = createSqlQueryConfig as unknown as jest.Mock;
const mockedExecuteQueryAndParse = executeQueryAndParse as unknown as jest.Mock;
const mockedMakeRowMapper = makeRowMapper as unknown as jest.Mock;

describe('whatsappGatewayCredentialsFetchService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('fetchWhatsappGatewayCredentialsFromApi -> uses mapRecordsToModels path (records)', async () => {
    // Arrange: have createSqlQueryConfig return a sentinel
    mockedCreateSqlQueryConfig.mockReturnValue({ sentinel: true });

    // When executeQueryAndParse is called, simulate it invoking the provided mapRecordsToModels
    mockedExecuteQueryAndParse.mockImplementation(async (queryConfig: any, key: string, mapRecordsToModels: any, parseCsvAndMap: any) => {
      expect(queryConfig).toEqual({ sentinel: true });
      expect(key).toBe('whatsapp_gateway_credentials');

      // Provide a records array to exercise mapRecordsToModels -> mapDtoToModel
      const records = [{ id: '1', gateway_name: 'G1', account_sid: 'AS1', auth_token: 'AT1', phone_number: 'PN1', is_active: 'true', created_at: 'c1', updated_at: 'u1' }];
      return mapRecordsToModels(records);
    });

    // Act
    const result = await svc.fetchWhatsappGatewayCredentialsFromApi();

    // Assert
    expect(mockedCreateSqlQueryConfig).toHaveBeenCalledWith(
      'whatsapp_gateway_credentials',
      'whatsapp_gateway_credentials',
      expect.any(Array),
      expect.any(Object)
    );

    expect(mockedExecuteQueryAndParse).toHaveBeenCalled();
    expect(Array.isArray(result)).toBe(true);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ id: '1', gateway_name: 'G1', account_sid: 'AS1', auth_token: 'AT1', phone_number: 'PN1', is_active: 'true', created_at: 'c1', updated_at: 'u1' });
  });

  test('fetchWhatsappGatewayCredentialsFromApi -> uses parseCsvAndMap path and conversions', async () => {
    mockedCreateSqlQueryConfig.mockReturnValue({ sentinel: true });

    // makeRowMapper should be provided to parseCsvToDtos; return a mapper that applies converters
    mockedMakeRowMapper.mockImplementation((fields: string[], converters: any) => {
      return (row: any[]) => {
        const obj: any = {};
        fields.forEach((f: string, i: number) => {
          const conv = converters && (converters as any)[f];
          const raw = row[i];
          obj[f] = conv ? conv(raw) : raw;
        });
        return obj;
      };
    });

    // parseCsvToDtos should be called with csv array and mapping; implement it to call rowMapper
    mockedParseCsvToDtos.mockImplementation((csvData: any, headerMapping: any, rowMapper: any) => {
      // ensure headerMapping contains the expected keys
      expect(headerMapping).toHaveProperty('gateway_name', 'gateway_name');
      expect(typeof rowMapper).toBe('function');

      // Simulate parsing a single CSV row where is_active is boolean-like and dates are null/undefined
      const dto = rowMapper(['2', 'G2', 'AS2', 'AT2', 'PN2', true, null, undefined]);
      return [dto];
    });

    // Simulate executeQueryAndParse calling the parseCsvAndMap path
    mockedExecuteQueryAndParse.mockImplementation(async (queryConfig: any, key: string, mapRecordsToModels: any, parseCsvAndMap: any) => {
      // Provide csvData array (header + rows) to trigger parseCsvAndMap
      return parseCsvAndMap(['header', 'row']);
    });

    const result = await svc.fetchWhatsappGatewayCredentialsFromApi();

    expect(mockedMakeRowMapper).toHaveBeenCalledWith(
      [
        'id',
        'gateway_name',
        'account_sid',
        'auth_token',
        'phone_number',
        'is_active',
        'created_at',
        'updated_at',
      ],
      expect.any(Object)
    );

    expect(mockedParseCsvToDtos).toHaveBeenCalled();
    expect(Array.isArray(result)).toBe(true);
    expect(result).toHaveLength(1);

    // The service converts is_active via String(v) and converts null/undefined dates to ''
    expect(result[0]).toMatchObject({ id: '2', gateway_name: 'G2', account_sid: 'AS2', auth_token: 'AT2', phone_number: 'PN2' });
    expect(result[0].is_active).toBe('true');
    expect(result[0].created_at).toBe('');
    expect(result[0].updated_at).toBe('');
  });

  // Note: internal helpers are exercised indirectly via executeQueryAndParse above.
});
