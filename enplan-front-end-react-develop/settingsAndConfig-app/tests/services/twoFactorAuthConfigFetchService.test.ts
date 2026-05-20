import { jest } from '@jest/globals';

jest.mock('commonApp/apiServiceUtils', () => ({
  parseCsvToDtos: jest.fn(),
  createSqlQueryConfig: jest.fn()
}));

jest.mock('../../src/services/fetchServiceHelper', () => ({
  executeQueryAndParse: jest.fn()
}));

import { createSqlQueryConfig, parseCsvToDtos } from 'commonApp/apiServiceUtils';
import { executeQueryAndParse } from '../../src/services/fetchServiceHelper';
import * as service from '../../src/services/twoFactorAuthConfigFetchService';

describe('twoFactorAuthConfigFetchService', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  test('fetchTwoFactorAuthConfigsFromApi maps records when executeQueryAndParse uses parseRecords', async () => {
    const dto = {
      id: '1',
      authentication_method: 'sms',
      retry_limit: '3',
      otp_expiry_time: '120'
    };

    (executeQueryAndParse as jest.Mock).mockImplementation((...args: any[]) => {
      const [, , parseRecords] = args as [any, any, any, any];
      return parseRecords([dto]);
    });

    const result = await service.fetchTwoFactorAuthConfigsFromApi();

    expect(createSqlQueryConfig).toHaveBeenCalledWith(
      'two_factor_auth_config',
      'two_factor_auth_config',
      expect.any(Array),
      expect.any(Object)
    );

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
    expect(result[0].authentication_method).toBe('sms');
    expect(result[0].retry_limit).toBe('3');
    expect(result[0].otp_expiry_time).toBe('120');
  });

  test('fetchTwoFactorAuthConfigsFromApi uses parseCsv path and parseCsvToDtos mapping', async () => {
    const parsedDto = {
      id: '2',
      authentication_method: 'email',
      retry_limit: '5',
      otp_expiry_time: '300'
    };

    (parseCsvToDtos as jest.Mock).mockImplementation((csv: any[], _header: any, transform: any) => {
      // Call the transform callback with a raw row to exercise the mapping and coalescing
      return [transform({ id: '2', authentication_method: 'email', retry_limit: 5, otp_expiry_time: 300 })];
    });

    (executeQueryAndParse as jest.Mock).mockImplementation((...args: any[]) => {
      const [, , , parseCsv] = args as [any, any, any, any];
      return parseCsv(['csv-line']);
    });

    const result = await service.fetchTwoFactorAuthConfigsFromApi();

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('2');
    expect(result[0].authentication_method).toBe('email');
  });

  test('parseAndMapData transform handles null and undefined values (becomes empty strings)', async () => {
    (parseCsvToDtos as jest.Mock).mockImplementation((csv: any[], _header: any, transform: any) => {
      // Ensure the transform callback runs with null/undefined values to hit the nullish coalescing branches
      return [transform({ id: null, authentication_method: undefined, retry_limit: null, otp_expiry_time: undefined })];
    });

    (executeQueryAndParse as jest.Mock).mockImplementation((...args: any[]) => {
      const [, , , parseCsv] = args as [any, any, any, any];
      return parseCsv(['line']);
    });

    const result = await service.fetchTwoFactorAuthConfigsFromApi();
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('');
    expect(result[0].authentication_method).toBe('');
    expect(result[0].retry_limit).toBe('');
    expect(result[0].otp_expiry_time).toBe('');
  });

  test('parseAndMapData returns empty array when CSV parser returns empty', async () => {
    (parseCsvToDtos as jest.Mock).mockReturnValue([]);

    (executeQueryAndParse as jest.Mock).mockImplementation((...args: any[]) => {
      const [, , , parseCsv] = args as [any, any, any, any];
      return parseCsv(['line']);
    });

    const result = await service.fetchTwoFactorAuthConfigsFromApi();
    expect(result).toEqual([]);
  });

  test('fetchTwoFactorAuthConfigsFromApi propagates errors from executeQueryAndParse', async () => {
    (executeQueryAndParse as jest.Mock).mockImplementation(() => {
      throw new Error('downstream-failure');
    });

    await expect(service.fetchTwoFactorAuthConfigsFromApi()).rejects.toThrow('downstream-failure');
  });

  test('parseAndMapData transform called for mixed rows hits both defined and undefined branches', async () => {
    // This mock will call the provided transform for two rows: one with values, one with undefineds
    (parseCsvToDtos as jest.Mock).mockImplementation((csv: any[], _header: any, transform: any) => {
      return [
        transform({ id: '10', authentication_method: 'app', retry_limit: 1, otp_expiry_time: 60 }),
        transform({ id: undefined, authentication_method: null, retry_limit: undefined, otp_expiry_time: null })
      ];
    });

    (executeQueryAndParse as jest.Mock).mockImplementation((...args: any[]) => {
      const [, , , parseCsv] = args as [any, any, any, any];
      return parseCsv(['line1', 'line2']);
    });

    const result = await service.fetchTwoFactorAuthConfigsFromApi();
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe('10');
    expect(result[1].id).toBe('');
    expect(result[1].authentication_method).toBe('');
  });
});
