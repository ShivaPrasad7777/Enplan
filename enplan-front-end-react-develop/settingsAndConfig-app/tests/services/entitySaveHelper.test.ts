import { quoteString } from '../../src/utils/saveServiceUtils';

jest.mock('../../src/services/serviceUtils', () => ({
  createSaveApiBody: jest.fn((headers: string, row: string, tableName: string, uniqueColumn: string) => ({
    tableName,
    csvData: [headers, row],
    hasHeaders: true,
    uniqueColumn,
  })),
  makeSaveApiCall: jest.fn(async (body: any, operationName: string) => ({ body, operationName })),
  logOperationStart: jest.fn(),
  logCsvData: jest.fn(),
  logOperationEnd: jest.fn(),
  logSaveSuccess: jest.fn(),
}));

import {
  buildEntityCsv,
  saveEntity,
  toggleEntityEnable,
} from '../../src/services/entitySaveHelper';

const mockedServiceUtils = jest.requireMock('../../src/services/serviceUtils') as any;

describe('entitySaveHelper', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('buildEntityCsv', () => {
    test('builds CSV for update with id and various value types', () => {
      const fields = [
        { name: 'name', value: "O'Reilly" },
        { name: 'count', value: 0 },
        { name: 'flag', value: false },
      ];

      const { headers, row } = buildEntityCsv(fields, 'id', 123);

      expect(headers).toBe('_ops|id|name|count|flag|is_active|is_enable');
      expect(row).toBe(`u|123|${quoteString("O'Reilly")}|0|false|true|true`);
    });

    test('builds CSV for new operation with empty id column', () => {
      const result = buildEntityCsv([], 'id', undefined, 'n');
      expect(result.headers).toBe('_ops|id|is_active|is_enable');
      expect(result.row).toBe('n||true|true');
    });

    test('omits id column when using name as unique and id missing', () => {
      const fields = [{ name: 'name', value: 'abc' }];
      const { headers } = buildEntityCsv(fields, 'id', undefined, 'u', true);
      expect(headers).toBe('_ops|name|is_active|is_enable');
    });

    test('throws when id missing for update and not using name as unique', () => {
      expect(() => buildEntityCsv([], 'my_id', null, 'u')).toThrow(/my_id is required/);
    });

    test('throws when required field missing', () => {
      const fields = [{ name: 'requiredField', required: true }];
      expect(() => buildEntityCsv(fields, 'id', '', 'n')).toThrow(/requiredField is required/);
    });
  });

  describe('saveEntity', () => {
    test('calls createSaveApiBody with id as unique column when id provided', async () => {
      mockedServiceUtils.createSaveApiBody.mockClear();

      const fields = [{ name: 'config_name', value: 'conf' }, { name: 'is_active', value: true }];
      const resp = await saveEntity('my_table', 'config_id', 5, 'config_name', fields, {});

      expect(mockedServiceUtils.createSaveApiBody).toHaveBeenCalled();
      const args = mockedServiceUtils.createSaveApiBody.mock.calls[0];
      expect(args[2]).toBe('my_table');
      expect(args[3]).toBe('config_id');
      expect(resp).toBeDefined();
    });

    test('uses displayName as unique column when id not provided', async () => {
      mockedServiceUtils.createSaveApiBody.mockClear();

      const fields = [{ name: 'config_name', value: 'conf' }];
      await saveEntity('my_table', 'config_id', null, 'config_name', fields, { useNameAsUnique: true });

      const args = mockedServiceUtils.createSaveApiBody.mock.calls[0];
      expect(args[3]).toBe('config_name');
    });

    test('respects custom logBuildTitle', async () => {
      const fields = [{ name: 'config_name', value: 'conf' }];
      await saveEntity('my_table', 'config_id', 1, 'config_name', fields, { logBuildTitle: 'Custom Build' });

      expect(mockedServiceUtils.logOperationStart).toHaveBeenCalledWith('Custom Build', expect.any(Object));
    });
  });

  describe('toggleEntityEnable', () => {
    test('builds correct CSV and calls api', async () => {
      mockedServiceUtils.createSaveApiBody.mockClear();
      const resp = await toggleEntityEnable('my_table', 'config_id', '42', false, 'Toggle It');

      expect(mockedServiceUtils.logOperationStart).toHaveBeenCalledWith('Toggle It', expect.any(Object));

      expect(mockedServiceUtils.createSaveApiBody).toHaveBeenCalledWith('_ops|config_id|is_enable', 'u|42|false', 'my_table', 'config_id');
      expect(resp).toBeDefined();
    });
  });
});
