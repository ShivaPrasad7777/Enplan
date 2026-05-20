import { finalizeCsvAndLog } from '../../src/services/saveCsvHelpers';

// Mock the serviceUtils module
const mockBuildCsvFromColumns = jest.fn();
const mockLogOperationStart = jest.fn();
const mockLogCsvData = jest.fn();
const mockLogOperationEnd = jest.fn();

jest.mock('../../src/services/serviceUtils', () => ({
  buildCsvFromColumns: (...args: any[]) => mockBuildCsvFromColumns(...args),
  logOperationStart: (...args: any[]) => mockLogOperationStart(...args),
  logCsvData: (...args: any[]) => mockLogCsvData(...args),
  logOperationEnd: (...args: any[]) => mockLogOperationEnd(...args),
}));

describe('saveCsvHelpers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('finalizeCsvAndLog', () => {
    it('should build CSV, log operations, and return headers and row with all parameters', () => {
      const operationLabel = 'Test Operation';
      const columns = [
        { name: 'field1', include: true, value: 'value1' },
        { name: 'field2', include: true, value: 'value2' },
      ];
      const context = { userId: '123', action: 'save' };
      const separatorLength = 30;

      mockBuildCsvFromColumns.mockReturnValue({
        headers: 'field1|field2',
        row: 'value1|value2',
      });

      const result = finalizeCsvAndLog(operationLabel, columns, context, separatorLength);

      expect(mockBuildCsvFromColumns).toHaveBeenCalledWith(columns);
      expect(mockLogOperationStart).toHaveBeenCalledWith(operationLabel, context);
      expect(mockLogCsvData).toHaveBeenCalledWith('field1|field2', 'value1|value2');
      expect(mockLogOperationEnd).toHaveBeenCalledWith(separatorLength);
      expect(result).toEqual({
        headers: 'field1|field2',
        row: 'value1|value2',
      });
    });

    it('should use default separatorLength of 24 when not provided', () => {
      const operationLabel = 'Default Separator Test';
      const columns = [
        { name: 'field1', include: true, value: 'value1' },
      ];

      mockBuildCsvFromColumns.mockReturnValue({
        headers: 'field1',
        row: 'value1',
      });

      finalizeCsvAndLog(operationLabel, columns);

      expect(mockLogOperationEnd).toHaveBeenCalledWith(24);
    });

    it('should work without context parameter', () => {
      const operationLabel = 'No Context Test';
      const columns = [
        { name: 'field1', include: true, value: 'value1' },
        { name: 'field2', include: false, value: 'value2' },
      ];

      mockBuildCsvFromColumns.mockReturnValue({
        headers: 'field1',
        row: 'value1',
      });

      const result = finalizeCsvAndLog(operationLabel, columns);

      expect(mockLogOperationStart).toHaveBeenCalledWith(operationLabel, undefined);
      expect(result).toEqual({
        headers: 'field1',
        row: 'value1',
      });
    });

    it('should handle empty columns array', () => {
      const operationLabel = 'Empty Columns Test';
      const columns: Array<{ name: string; include: boolean; value: string }> = [];

      mockBuildCsvFromColumns.mockReturnValue({
        headers: '',
        row: '',
      });

      const result = finalizeCsvAndLog(operationLabel, columns);

      expect(mockBuildCsvFromColumns).toHaveBeenCalledWith([]);
      expect(mockLogCsvData).toHaveBeenCalledWith('', '');
      expect(result).toEqual({
        headers: '',
        row: '',
      });
    });

    it('should handle columns with include: false (excluded from CSV)', () => {
      const operationLabel = 'Excluded Columns Test';
      const columns = [
        { name: 'field1', include: true, value: 'value1' },
        { name: 'field2', include: false, value: 'value2' },
        { name: 'field3', include: true, value: 'value3' },
      ];

      mockBuildCsvFromColumns.mockReturnValue({
        headers: 'field1|field3',
        row: 'value1|value3',
      });

      const result = finalizeCsvAndLog(operationLabel, columns);

      expect(mockBuildCsvFromColumns).toHaveBeenCalledWith(columns);
      expect(result).toEqual({
        headers: 'field1|field3',
        row: 'value1|value3',
      });
    });

    it('should handle custom separatorLength value', () => {
      const operationLabel = 'Custom Separator Test';
      const columns = [{ name: 'field1', include: true, value: 'value1' }];
      const customSeparatorLength = 50;

      mockBuildCsvFromColumns.mockReturnValue({
        headers: 'field1',
        row: 'value1',
      });

      finalizeCsvAndLog(operationLabel, columns, undefined, customSeparatorLength);

      expect(mockLogOperationEnd).toHaveBeenCalledWith(customSeparatorLength);
    });

    it('should handle context with complex nested objects', () => {
      const operationLabel = 'Complex Context Test';
      const columns = [{ name: 'field1', include: true, value: 'value1' }];
      const complexContext = {
        user: { id: '123', name: 'Test User' },
        metadata: { timestamp: '2024-01-01', version: '1.0' },
        nested: { deep: { value: 'test' } },
      };

      mockBuildCsvFromColumns.mockReturnValue({
        headers: 'field1',
        row: 'value1',
      });

      finalizeCsvAndLog(operationLabel, columns, complexContext);

      expect(mockLogOperationStart).toHaveBeenCalledWith(operationLabel, complexContext);
    });

    it('should handle columns with empty string values', () => {
      const operationLabel = 'Empty Values Test';
      const columns = [
        { name: 'field1', include: true, value: '' },
        { name: 'field2', include: true, value: 'value2' },
      ];

      mockBuildCsvFromColumns.mockReturnValue({
        headers: 'field1|field2',
        row: '|value2',
      });

      const result = finalizeCsvAndLog(operationLabel, columns);

      expect(result).toEqual({
        headers: 'field1|field2',
        row: '|value2',
      });
    });

    it('should handle columns with special characters in values', () => {
      const operationLabel = 'Special Characters Test';
      const columns = [
        { name: 'field1', include: true, value: 'value|with|pipes' },
        { name: 'field2', include: true, value: 'value with spaces' },
      ];

      mockBuildCsvFromColumns.mockReturnValue({
        headers: 'field1|field2',
        row: 'value|with|pipes|value with spaces',
      });

      const result = finalizeCsvAndLog(operationLabel, columns);

      expect(result.headers).toBe('field1|field2');
      expect(result.row).toBe('value|with|pipes|value with spaces');
    });

    it('should handle separatorLength of 0', () => {
      const operationLabel = 'Zero Separator Test';
      const columns = [{ name: 'field1', include: true, value: 'value1' }];

      mockBuildCsvFromColumns.mockReturnValue({
        headers: 'field1',
        row: 'value1',
      });

      finalizeCsvAndLog(operationLabel, columns, undefined, 0);

      expect(mockLogOperationEnd).toHaveBeenCalledWith(0);
    });

    it('should handle separatorLength with large number', () => {
      const operationLabel = 'Large Separator Test';
      const columns = [{ name: 'field1', include: true, value: 'value1' }];
      const largeSeparatorLength = 1000;

      mockBuildCsvFromColumns.mockReturnValue({
        headers: 'field1',
        row: 'value1',
      });

      finalizeCsvAndLog(operationLabel, columns, undefined, largeSeparatorLength);

      expect(mockLogOperationEnd).toHaveBeenCalledWith(largeSeparatorLength);
    });

    it('should handle all columns excluded (include: false)', () => {
      const operationLabel = 'All Excluded Test';
      const columns = [
        { name: 'field1', include: false, value: 'value1' },
        { name: 'field2', include: false, value: 'value2' },
      ];

      mockBuildCsvFromColumns.mockReturnValue({
        headers: '',
        row: '',
      });

      const result = finalizeCsvAndLog(operationLabel, columns);

      expect(mockBuildCsvFromColumns).toHaveBeenCalledWith(columns);
      expect(result).toEqual({
        headers: '',
        row: '',
      });
    });

    it('should handle single column', () => {
      const operationLabel = 'Single Column Test';
      const columns = [{ name: 'field1', include: true, value: 'value1' }];

      mockBuildCsvFromColumns.mockReturnValue({
        headers: 'field1',
        row: 'value1',
      });

      const result = finalizeCsvAndLog(operationLabel, columns);

      expect(result).toEqual({
        headers: 'field1',
        row: 'value1',
      });
    });

    it('should handle many columns', () => {
      const operationLabel = 'Many Columns Test';
      const columns = Array.from({ length: 20 }, (_, i) => ({
        name: `field${i}`,
        include: true,
        value: `value${i}`,
      }));

      const headers = columns.map(c => c.name).join('|');
      const row = columns.map(c => c.value).join('|');

      mockBuildCsvFromColumns.mockReturnValue({
        headers,
        row,
      });

      const result = finalizeCsvAndLog(operationLabel, columns);

      expect(result.headers).toBe(headers);
      expect(result.row).toBe(row);
    });

    it('should call all logging functions in correct order', () => {
      const operationLabel = 'Order Test';
      const columns = [{ name: 'field1', include: true, value: 'value1' }];
      const context = { test: 'context' };

      mockBuildCsvFromColumns.mockReturnValue({
        headers: 'field1',
        row: 'value1',
      });

      finalizeCsvAndLog(operationLabel, columns, context, 30);

      // Verify call order
      const calls = [
        mockBuildCsvFromColumns.mock.invocationCallOrder[0],
        mockLogOperationStart.mock.invocationCallOrder[0],
        mockLogCsvData.mock.invocationCallOrder[0],
        mockLogOperationEnd.mock.invocationCallOrder[0],
      ];

      expect(calls[0]).toBeLessThan(calls[1]);
      expect(calls[1]).toBeLessThan(calls[2]);
      expect(calls[2]).toBeLessThan(calls[3]);
    });

    it('should handle null context explicitly passed', () => {
      const operationLabel = 'Null Context Test';
      const columns = [{ name: 'field1', include: true, value: 'value1' }];

      mockBuildCsvFromColumns.mockReturnValue({
        headers: 'field1',
        row: 'value1',
      });

      // TypeScript won't allow null, but we can test with undefined
      finalizeCsvAndLog(operationLabel, columns, undefined);

      expect(mockLogOperationStart).toHaveBeenCalledWith(operationLabel, undefined);
    });

    it('should handle context with empty object', () => {
      const operationLabel = 'Empty Context Test';
      const columns = [{ name: 'field1', include: true, value: 'value1' }];
      const emptyContext = {};

      mockBuildCsvFromColumns.mockReturnValue({
        headers: 'field1',
        row: 'value1',
      });

      finalizeCsvAndLog(operationLabel, columns, emptyContext);

      expect(mockLogOperationStart).toHaveBeenCalledWith(operationLabel, emptyContext);
    });
  });
});








