import { jest } from '@jest/globals';

// Mock external dependencies used by the module under test.
jest.mock('commonApp/apiServiceUtils', () => ({
  parseCsvToDtos: jest.fn(),
  createSqlQueryConfig: jest.fn()
}));

jest.mock('../../src/services/fetchServiceHelper', () => ({
  executeQueryAndParse: jest.fn()
}));

import { createSqlQueryConfig, parseCsvToDtos } from 'commonApp/apiServiceUtils';
import { executeQueryAndParse } from '../../src/services/fetchServiceHelper';
import * as service from '../../src/services/authenticatorAppConfigFetchService';

describe('authenticatorAppConfigFetchService', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  test('fetchAuthenticatorAppConfigsFromApi uses parseCsv path and maps tenant_id undefined', async () => {
    const mockDto = {
      config_id: '1',
      provider_id: '2',
      client_id: 'cid',
      client_secret: 'secret',
      idp_url: 'url',
      redirect_url: 'r',
      auth_protocol: 'p',
      user_email: 'u',
      // tenant_id intentionally missing to exercise undefined branch
      created_at: 't1',
      updated_at: 't2'
    };

    (parseCsvToDtos as jest.Mock).mockImplementation((csvData: any, headerMapping: any, transform: any) => {
      // Return dto shaped objects as if parsed by CSV parser
      return [mockDto];
    });

    // executeQueryAndParse will call the parseCsv callback and return its result
    (executeQueryAndParse as jest.Mock).mockImplementation((queryConfig: any, tableName: any, parseRecords: any, parseCsv: any) => {
      // call parseCsv to exercise parseAndMapData
      return parseCsv(['csv-line']);
    });

    const result = await service.fetchAuthenticatorAppConfigsFromApi();

    expect(createSqlQueryConfig).toHaveBeenCalledWith(
      'authenticator_app_config',
      'authenticator_app_config',
      expect.any(Array),
      expect.any(Object)
    );

    expect(result).toHaveLength(1);
    expect(result[0].config_id).toBe('1');
    expect(result[0].tenant_id).toBeUndefined();
  });

  test('fetchAuthenticatorAppConfigsFromApi uses parseRecords path and maps tenant_id present', async () => {
    const dtoWithTenant = {
      config_id: '10',
      provider_id: '20',
      client_id: 'cid-2',
      client_secret: 'secret-2',
      idp_url: 'url-2',
      redirect_url: 'r-2',
      auth_protocol: 'p-2',
      user_email: 'u-2',
      tenant_id: 'tenant-xyz',
      created_at: 't3',
      updated_at: 't4'
    };

    // executeQueryAndParse will call parseRecords with records array
    (executeQueryAndParse as jest.Mock).mockImplementation((queryConfig: any, tableName: any, parseRecords: any, parseCsv: any) => {
      return parseRecords([dtoWithTenant]);
    });

    const result = await service.fetchAuthenticatorAppConfigsFromApi();

    expect(result).toHaveLength(1);
    expect(result[0].config_id).toBe('10');
    expect(result[0].tenant_id).toBe('tenant-xyz');
  });

  test('fetchAuthenticatorAppConfigsFromApi propagates errors from executeQueryAndParse', async () => {
    (executeQueryAndParse as jest.Mock).mockImplementation(() => {
      throw new Error('downstream-failure');
    });

    await expect(service.fetchAuthenticatorAppConfigsFromApi()).rejects.toThrow('downstream-failure');
  });

  test('parseAndMapData returns empty array when CSV parser returns empty', async () => {
    (parseCsvToDtos as jest.Mock).mockReturnValue([]);

    (executeQueryAndParse as jest.Mock).mockImplementation((queryConfig: any, tableName: any, parseRecords: any, parseCsv: any) => {
      return parseCsv(['line']);
    });

    const result = await service.fetchAuthenticatorAppConfigsFromApi();
    expect(result).toEqual([]);
  });

  test('transform function inside parseCsvToDtos maps nulls and tenant_id correctly', async () => {
    // Make parseCsvToDtos execute the transform function with raw rowData
    (parseCsvToDtos as jest.Mock).mockImplementation((csvData: any, headerMapping: any, transform: any) => {
      const raw = {
        config_id: null,
        provider_id: null,
        client_id: undefined,
        client_secret: null,
        idp_url: null,
        redirect_url: null,
        auth_protocol: null,
        user_email: null,
        tenant_id: 'tenant-123',
        created_at: null,
        updated_at: null
      };
      return [transform(raw)];
    });

    (executeQueryAndParse as jest.Mock).mockImplementation((queryConfig: any, tableName: any, parseRecords: any, parseCsv: any) => {
      return parseCsv(['line']);
    });

    const result = await service.fetchAuthenticatorAppConfigsFromApi();
    expect(result).toHaveLength(1);
    // Fields that were null/undefined become empty strings via String(... ?? '')
    expect(result[0].config_id).toBe('');
    expect(result[0].provider_id).toBe('');
    expect(result[0].client_id).toBe('');
    expect(result[0].tenant_id).toBe('tenant-123');
  });

  test('transform function handles falsy tenant_id values as undefined', async () => {
    (parseCsvToDtos as jest.Mock).mockImplementation((csvData: any, headerMapping: any, transform: any) => {
      const rawNull = { tenant_id: null, config_id: '1', provider_id: '1', client_id: 'c1', client_secret: 's1', idp_url: 'i1', redirect_url: 'r1', auth_protocol: 'p1', user_email: 'e1', created_at: 't1', updated_at: 't2' };
      const rawEmpty = { tenant_id: '', config_id: '2', provider_id: '2', client_id: 'c2', client_secret: 's2', idp_url: 'i2', redirect_url: 'r2', auth_protocol: 'p2', user_email: 'e2', created_at: 't3', updated_at: 't4' };
      const rawZero = { tenant_id: 0, config_id: '3', provider_id: '3', client_id: 'c3', client_secret: 's3', idp_url: 'i3', redirect_url: 'r3', auth_protocol: 'p3', user_email: 'e3', created_at: 't5', updated_at: 't6' };
      return [transform(rawNull), transform(rawEmpty), transform(rawZero)];
    });

    (executeQueryAndParse as jest.Mock).mockImplementation((queryConfig: any, tableName: any, parseRecords: any, parseCsv: any) => {
      return parseCsv(['line']);
    });

    const result = await service.fetchAuthenticatorAppConfigsFromApi();
    expect(result).toHaveLength(3);
    // null tenant_id -> undefined (falsy, ternary returns undefined)
    expect(result[0].tenant_id).toBeUndefined();
    // empty string tenant_id -> undefined (empty string is falsy in ternary)
    expect(result[1].tenant_id).toBeUndefined();
    // numeric 0 tenant_id -> undefined (0 is falsy in ternary)
    expect(result[2].tenant_id).toBeUndefined();
  });

  test('transform function handles truthy tenant_id values', async () => {
    (parseCsvToDtos as jest.Mock).mockImplementation((csvData: any, headerMapping: any, transform: any) => {
      const rawString = { tenant_id: 'tenant-abc', config_id: '1', provider_id: '1', client_id: 'c1', client_secret: 's1', idp_url: 'i1', redirect_url: 'r1', auth_protocol: 'p1', user_email: 'e1', created_at: 't1', updated_at: 't2' };
      const rawNumber = { tenant_id: 123, config_id: '2', provider_id: '2', client_id: 'c2', client_secret: 's2', idp_url: 'i2', redirect_url: 'r2', auth_protocol: 'p2', user_email: 'e2', created_at: 't3', updated_at: 't4' };
      return [transform(rawString), transform(rawNumber)];
    });

    (executeQueryAndParse as jest.Mock).mockImplementation((queryConfig: any, tableName: any, parseRecords: any, parseCsv: any) => {
      return parseCsv(['line']);
    });

    const result = await service.fetchAuthenticatorAppConfigsFromApi();
    expect(result).toHaveLength(2);
    // string tenant_id -> 'tenant-abc' (truthy, converted to string)
    expect(result[0].tenant_id).toBe('tenant-abc');
    // numeric positive tenant_id -> '123' (truthy, converted to string)
    expect(result[1].tenant_id).toBe('123');
  });
});
