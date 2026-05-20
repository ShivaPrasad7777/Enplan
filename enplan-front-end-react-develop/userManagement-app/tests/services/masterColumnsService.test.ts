import { jest } from '@jest/globals';

describe('masterColumnsService - fetchColumnsWithPermissionFilter', () => {
  afterEach(() => {
    jest.resetModules();
    jest.restoreAllMocks();
  });

  it('returns empty array when API returns empty array', async () => {
    jest.resetModules();

    const makeDataApiCall = jest.fn().mockResolvedValue([]);
    const parseCsvToDtos = jest.fn();
    const createSqlQueryConfig = jest.fn();
    const createApiPayload = jest.fn();

    jest.doMock('commonApp/apiServiceUtils', () => ({ makeDataApiCall, parseCsvToDtos, createSqlQueryConfig, createApiPayload }), { virtual: true });

    const { fetchColumnsWithPermissionFilter } = require('../../src/services/masterColumnsService');
    const result = await fetchColumnsWithPermissionFilter();

    expect(makeDataApiCall).toHaveBeenCalled();
    expect(Array.isArray(result)).toBe(true);
    expect(result).toHaveLength(0);
  });

  it('parses CSV response and returns unique sorted column names (filters by EnablePermissionFilter)', async () => {
    jest.resetModules();

    const makeDataApiCall = jest.fn().mockResolvedValue(['Id,ColumnName,EnablePermissionFilter', 'r1', 'r2']);
    const createSqlQueryConfig = jest.fn();
    const createApiPayload = jest.fn();

    const parseCsvToDtos = jest.fn(() => [
      ({ Id: '1', ColumnName: 'zeta', EnablePermissionFilter: true } as any),
      ({ Id: '2', ColumnName: 'alpha', EnablePermissionFilter: ' TRUE ' } as any),
      ({ Id: '3', ColumnName: 'alpha', EnablePermissionFilter: true } as any),
      ({ Id: '4', ColumnName: '', EnablePermissionFilter: true } as any),
      ({ Id: '5', ColumnName: 'nullname', EnablePermissionFilter: false } as any),
    ]);

    jest.doMock('commonApp/apiServiceUtils', () => ({ makeDataApiCall, parseCsvToDtos, createSqlQueryConfig, createApiPayload }), { virtual: true });

    const { fetchColumnsWithPermissionFilter } = require('../../src/services/masterColumnsService');
    const result = await fetchColumnsWithPermissionFilter();

    // should include only enabled names, unique and sorted
    expect(result).toEqual(['alpha', 'zeta']);
  });

  it('handles object-shaped API responses: records, results and sqlResults', async () => {
    jest.resetModules();

    const parseCsvToDtos = jest.fn();
    const createSqlQueryConfig = jest.fn();
    const createApiPayload = jest.fn();

    // records
    let makeDataApiCall = jest.fn().mockResolvedValue({ records: [{ ColumnName: 'b' }, { columnname: 'a' }, { ColumnName: null }] });
    jest.doMock('commonApp/apiServiceUtils', () => ({ makeDataApiCall, parseCsvToDtos, createSqlQueryConfig, createApiPayload }), { virtual: true });
    let { fetchColumnsWithPermissionFilter } = require('../../src/services/masterColumnsService');
    let result = await fetchColumnsWithPermissionFilter();
    expect(result).toEqual(['a', 'b']);

    // results
    jest.resetModules();
    makeDataApiCall = jest.fn().mockResolvedValue({ results: [{ ColumnName: 'c' }, { columnname: 'd' }] });
    jest.doMock('commonApp/apiServiceUtils', () => ({ makeDataApiCall, parseCsvToDtos, createSqlQueryConfig, createApiPayload }), { virtual: true });
    ({ fetchColumnsWithPermissionFilter } = require('../../src/services/masterColumnsService'));
    result = await fetchColumnsWithPermissionFilter();
    expect(result).toEqual(['c', 'd']);

    // sqlResults
    jest.resetModules();
    makeDataApiCall = jest.fn().mockResolvedValue({ sqlResults: [{ ColumnName: 'x' }] });
    jest.doMock('commonApp/apiServiceUtils', () => ({ makeDataApiCall, parseCsvToDtos, createSqlQueryConfig, createApiPayload }), { virtual: true });
    ({ fetchColumnsWithPermissionFilter } = require('../../src/services/masterColumnsService'));
    result = await fetchColumnsWithPermissionFilter();
    expect(result).toEqual(['x']);
  });

  it('returns empty array when array response contains only header string', async () => {
    jest.resetModules();

    const makeDataApiCall = jest.fn().mockResolvedValue(['Id,ColumnName,EnablePermissionFilter']);
    const parseCsvToDtos = jest.fn();
    const createSqlQueryConfig = jest.fn();
    const createApiPayload = jest.fn();

    jest.doMock('commonApp/apiServiceUtils', () => ({ makeDataApiCall, parseCsvToDtos, createSqlQueryConfig, createApiPayload }), { virtual: true });

    const { fetchColumnsWithPermissionFilter } = require('../../src/services/masterColumnsService');
    const result = await fetchColumnsWithPermissionFilter();

    expect(result).toEqual([]);
  });

  it('catches exceptions from makeDataApiCall and returns empty array', async () => {
    jest.resetModules();

    const error = new Error('network');
    const makeDataApiCall = jest.fn().mockRejectedValue(error);
    const parseCsvToDtos = jest.fn();
    const createSqlQueryConfig = jest.fn();
    const createApiPayload = jest.fn();

    const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    jest.doMock('commonApp/apiServiceUtils', () => ({ makeDataApiCall, parseCsvToDtos, createSqlQueryConfig, createApiPayload }), { virtual: true });

    const { fetchColumnsWithPermissionFilter } = require('../../src/services/masterColumnsService');
    const result = await fetchColumnsWithPermissionFilter();

    expect(result).toEqual([]);
    expect(consoleSpy).toHaveBeenCalledWith('fetchColumnsWithPermissionFilter failed', error);
  });

  it('uses the provided rowToDto to convert raw rows (parses types and mappings)', async () => {
    jest.resetModules();

    const capturedDtos: any[] = [];
    const makeDataApiCall = jest.fn().mockResolvedValue(['Id,ColumnName,EnablePermissionFilter', 'r1']);
    const createSqlQueryConfig = jest.fn();
    const createApiPayload = jest.fn();

    const parseCsvToDtos = jest.fn((csv: any, headerMap: any, rowToDto: any) => {
      const rawRows = [
        { Id: '7', ColumnName: 'zeta', EnablePermissionFilter: ' TRUE ', IsNullable: ' false ', IsPrimaryKey: ' TRUE ', IsUniqueColumn: 'false', transformexpression: undefined, sourcecolumn: 'src' },
        { Id: '8', columnname: 'alpha', EnablePermissionFilter: true, IsNullable: 0, IsPrimaryKey: ' false ', IsUniqueColumn: 1, TransformExpression: null, SourceColumn: null },
        { Id: '9', ColumnName: '', EnablePermissionFilter: 'true' },
        { /* missing Id and ColumnName to exercise fallbacks */ IsUniqueColumn: 0, EnablePermissionFilter: true },
        { Id: '10', ColumnName: 'beta', EnablePermissionFilter: 1, IsNullable: false, IsPrimaryKey: 1, IsUniqueColumn: 0 }
      ];

      return rawRows.map((r: any) => {
        const dto = rowToDto(r);
        capturedDtos.push(dto);
        return dto;
      });
    });

    jest.doMock('commonApp/apiServiceUtils', () => ({ makeDataApiCall, parseCsvToDtos, createSqlQueryConfig, createApiPayload }), { virtual: true });

    const { fetchColumnsWithPermissionFilter } = require('../../src/services/masterColumnsService');
    const result = await fetchColumnsWithPermissionFilter();

    // Should include only enabled names, unique and sorted ('' is ignored)
    expect(result).toEqual(['alpha', 'beta', 'zeta']);

    // Inspect converted DTOs to ensure rowToDto parsed types correctly
    expect(capturedDtos.length).toBe(5);
    expect(capturedDtos[0].Id).toBe(7);
    expect(capturedDtos[0].EnablePermissionFilter).toBe(true);
    expect(capturedDtos[0].IsNullable).toBe(false);
    expect(capturedDtos[0].IsPrimaryKey).toBe(true);
    expect(capturedDtos[0].IsUniqueColumn).toBe(false);
    expect(capturedDtos[0].TransformExpression).toBeNull();
    expect(capturedDtos[0].SourceColumn).toBe('src');

    expect(capturedDtos[1].Id).toBe(8);
    expect(capturedDtos[1].EnablePermissionFilter).toBe(true);
    expect(capturedDtos[1].IsNullable).toBe(false);
    expect(capturedDtos[1].IsPrimaryKey).toBe(false);
    expect(capturedDtos[1].IsUniqueColumn).toBe(true);
    expect(capturedDtos[1].TransformExpression).toBeNull();
    expect(capturedDtos[1].SourceColumn).toBeNull();

    // fourth captured row (missing Id/ColumnName fallback)
    expect(capturedDtos[3].Id).toBe(0);
    expect(capturedDtos[3].ColumnName).toBe('');

    // fifth captured row (numeric branches for IsPrimaryKey)
    expect(capturedDtos[4].Id).toBe(10);
    expect(capturedDtos[4].EnablePermissionFilter).toBe(true);
    expect(capturedDtos[4].IsNullable).toBe(false);
    expect(capturedDtos[4].IsPrimaryKey).toBe(true);
    expect(capturedDtos[4].IsUniqueColumn).toBe(false);
  });

  it('returns empty array when API returns nullish (null/undefined)', async () => {
    jest.resetModules();

    const makeDataApiCall = jest.fn().mockResolvedValue(null);
    const parseCsvToDtos = jest.fn();
    const createSqlQueryConfig = jest.fn();
    const createApiPayload = jest.fn();

    jest.doMock('commonApp/apiServiceUtils', () => ({ makeDataApiCall, parseCsvToDtos, createSqlQueryConfig, createApiPayload }), { virtual: true });

    const { fetchColumnsWithPermissionFilter } = require('../../src/services/masterColumnsService');
    const result = await fetchColumnsWithPermissionFilter();

    expect(result).toEqual([]);
  });
});
