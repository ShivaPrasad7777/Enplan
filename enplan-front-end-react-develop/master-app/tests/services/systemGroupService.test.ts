jest.mock('../../src/services/fetchHelpers', () => ({
  fetchCsvModels: jest.fn()
}));

import { fetchCsvModels } from '../../src/services/fetchHelpers';
const fetchCsvModelsMock = fetchCsvModels as jest.MockedFunction<any>;

import service, { fetchSystemGroups } from '../../src/services/systemGroupService';

describe('systemGroupService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('maps rows to models including nullish and falsy values', async () => {
    (fetchCsvModelsMock as any).mockImplementation(async (options: any) => {
      // basic contract checks
      expect(options.queryName).toBe('GetSystemGroups');
      expect(options.tableName).toBe('systemgroup');
      expect(options.pageSize).toBe(500);
      expect(typeof options.rowToDto).toBe('function');
      expect(typeof options.mapDtoToModel).toBe('function');

      // exercise the mapper functions with a variety of edge inputs
      const dto1 = options.rowToDto({ Id: 5, Label: 'Label' });
      const dto2 = options.rowToDto({ Id: 0, Label: false });

      const dto3 = options.rowToDto({}); // missing values -> empty strings
      // exercise nullish path inside mapDtoToModel by passing undefined/null directly
      const dto4 = { Id: undefined, Label: null } as any;

      const models = [
        options.mapDtoToModel(dto1),
        options.mapDtoToModel(dto2),
        options.mapDtoToModel(dto3),
        options.mapDtoToModel(dto4)
      ];

      return models;
    });

    const result = await fetchSystemGroups();

    expect(result).toEqual([
      { id: '5', label: 'Label' },
      { id: '0', label: 'false' },
      { id: '', label: '' },
      { id: '', label: '' }
    ]);

    expect(fetchCsvModelsMock).toHaveBeenCalledTimes(1);
  });

  test('propagates errors from fetchCsvModels', async () => {
    (fetchCsvModelsMock as any).mockRejectedValueOnce(new Error('boom'));
    await expect(fetchSystemGroups()).rejects.toThrow('boom');
    expect(fetchCsvModelsMock).toHaveBeenCalledTimes(1);
  });

  test('default export contains fetchSystemGroups', () => {
    expect(typeof service.fetchSystemGroups).toBe('function');
  });
});
