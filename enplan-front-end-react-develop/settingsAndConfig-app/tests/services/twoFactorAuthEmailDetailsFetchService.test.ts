import { jest } from '@jest/globals';

jest.mock('commonApp/apiServiceUtils', () => ({
  createSqlQueryConfig: jest.fn(),
  parseCsvToDtos: jest.fn(),
}));

jest.mock('../../src/services/fetchServiceHelper', () => ({
  executeQueryAndParse: jest.fn(),
}));

import { createSqlQueryConfig, parseCsvToDtos } from 'commonApp/apiServiceUtils';
import { executeQueryAndParse } from '../../src/services/fetchServiceHelper';

// Import the module under test after we have mocked collaborators
import { fetchTwoFactorAuthEmailDetailsFromApi } from '../../src/services/twoFactorAuthEmailDetailsFetchService';

describe('twoFactorAuthEmailDetailsFetchService', () => {
  const origConsoleLog = console.log;

  beforeEach(() => {
    jest.resetAllMocks();
    console.log = jest.fn();
  });

  afterEach(() => {
    console.log = origConsoleLog;
  });

  it('calls createSqlQueryConfig with expected args and delegates to executeQueryAndParse (records path)', async () => {
    // Arrange: ensure createSqlQueryConfig returns a recognisable object
    (createSqlQueryConfig as jest.Mock).mockReturnValue({ cfg: 'ok' });

    // mock executeQueryAndParse to call the provided mapRecordsToModels callback
    (executeQueryAndParse as jest.Mock).mockImplementation(async (...args: any[]) => {
      const [qc, key, mapRecordsToModels, parseAndMapData] = args as [any, string, any, any];
      // verify config and key passed through
      expect(qc).toEqual({ cfg: 'ok' });
      expect(key).toBe('two_factor_auth_email_details');

      // call mapRecordsToModels with a sample record and return its result
      const mapped = mapRecordsToModels([{ config_id: 'x', email_subject: 'sub', email_body: 'body' }]);
      return mapped;
    });

    // Act
    const result = await fetchTwoFactorAuthEmailDetailsFromApi();

    // Assert
    expect(createSqlQueryConfig).toHaveBeenCalled();
    // ensure executeQueryAndParse returned the mapped models
    expect(Array.isArray(result)).toBe(true);
    expect(result[0]).toEqual({ config_id: 'x', email_subject: 'sub', email_body: 'body' });
    // mapRecordsToModels should have logged the mapped models internally
    expect(console.log).toHaveBeenCalledWith(
      'fetchTwoFactorAuthEmailDetailsFromApi: Mapped models from records:',
      expect.any(Array)
    );
  });

  it('uses parseAndMapData path when executeQueryAndParse supplies csvData', async () => {
    (createSqlQueryConfig as jest.Mock).mockReturnValue({ cfg: 'csv' });

    // parseCsvToDtos should be called by parseAndMapData; implement it to invoke mapper
    (parseCsvToDtos as jest.Mock).mockImplementation((csvData: any, headerMapping: any, rowMapper: any) => {
      // simulate a single parsed row with number and null values to exercise String() and ?? behavior
      const raw = { config_id: 123, email_subject: null, email_body: undefined };
      return [rowMapper(raw)];
    });

    (executeQueryAndParse as jest.Mock).mockImplementation(async (...args: any[]) => {
      const [, , , parseAndMapData] = args as [any, string, any, any];
      // simulate csvData being returned from API and call parseAndMapData
      const csvData = ['header', 'row1'];
      return parseAndMapData(csvData);
    });

    const res = await fetchTwoFactorAuthEmailDetailsFromApi();

    // config_id number 123 should be converted to string '123', null/undefined should become ''
    expect(res).toEqual([{ config_id: '123', email_subject: '', email_body: '' }]);
    // ensure parseCsvToDtos was called with expected header mapping
    expect(parseCsvToDtos).toHaveBeenCalledWith(
      expect.any(Array),
      expect.objectContaining({ config_id: 'config_id', email_subject: 'email_subject' }),
      expect.any(Function)
    );
    // logs for parsed DTOs and mapped models executed
    expect(console.log).toHaveBeenCalledWith('fetchTwoFactorAuthEmailDetailsFromApi: parsed DTOs:', expect.any(Array));
    expect(console.log).toHaveBeenCalledWith('fetchTwoFactorAuthEmailDetailsFromApi: mapped models:', expect.any(Array));
  });

  it('returns empty array when parseCsvToDtos returns empty', async () => {
    (createSqlQueryConfig as jest.Mock).mockReturnValue({ cfg: 'empty' });

    (parseCsvToDtos as jest.Mock).mockReturnValue([]);

    (executeQueryAndParse as jest.Mock).mockImplementation(async (...args: any[]) => {
      const [, , , parseAndMapData] = args as [any, string, any, any];
      return parseAndMapData(['h']);
    });

    const out = await fetchTwoFactorAuthEmailDetailsFromApi();
    expect(out).toEqual([]);
  });

  it('covers nullish and non-nullish config_id in row mapper', async () => {
    (createSqlQueryConfig as jest.Mock).mockReturnValue({ cfg: 'mixed' });

    // Call rowMapper twice with undefined and defined config_id to exercise both branches
    (parseCsvToDtos as jest.Mock).mockImplementation((csvData: any, headerMapping: any, rowMapper: any) => {
      const r1 = { /* config_id missing */ email_subject: 's1', email_body: 'b1' };
      const r2 = { config_id: 'cid-2', email_subject: 's2', email_body: 'b2' };
      return [rowMapper(r1), rowMapper(r2)];
    });

    (executeQueryAndParse as jest.Mock).mockImplementation(async (...args: any[]) => {
      const [, , , parseAndMapData] = args as [any, string, any, any];
      return parseAndMapData(['h', 'r1', 'r2']);
    });

    const res = await fetchTwoFactorAuthEmailDetailsFromApi();
    expect(res).toEqual([
      { config_id: '', email_subject: 's1', email_body: 'b1' },
      { config_id: 'cid-2', email_subject: 's2', email_body: 'b2' }
    ]);
  });

  it('handles empty records array in mapRecordsToModels without throwing', async () => {
    (createSqlQueryConfig as jest.Mock).mockReturnValue({ cfg: 'emptyRecords' });

    (executeQueryAndParse as jest.Mock).mockImplementation(async (...args: any[]) => {
      const [, , mapRecordsToModels] = args as [any, string, any];
      // call with empty records
      return mapRecordsToModels([]);
    });

    const out = await fetchTwoFactorAuthEmailDetailsFromApi();
    expect(out).toEqual([]);
    expect(console.log).toHaveBeenCalledWith(
      'fetchTwoFactorAuthEmailDetailsFromApi: Mapped models from records:',
      []
    );
  });
});
