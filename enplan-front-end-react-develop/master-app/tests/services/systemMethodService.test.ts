/* eslint-env jest */
/* eslint-disable @typescript-eslint/no-explicit-any */
jest.mock('../../src/services/fetchHelpers', () => ({
  fetchCsvModels: jest.fn()
}));

import { fetchCsvModels } from '../../src/services/fetchHelpers';
import systemMethodService, { SystemMethodDto, SystemMethodModel } from '../../src/services/systemMethodService';

const mockedFetch = fetchCsvModels as unknown as jest.Mock;

describe('systemMethodService', () => {
  beforeEach(() => {
    mockedFetch.mockReset();
  });

  it('calls fetchCsvModels with expected config and returns models', async () => {
    const returnModels: SystemMethodModel[] = [{ id: '1', key: 'k', label: 'l' }];
    mockedFetch.mockResolvedValue(returnModels);

    const result = await systemMethodService.fetchSystemMethods();

    expect(result).toBe(returnModels);
    expect(mockedFetch).toHaveBeenCalledTimes(1);
    const config = mockedFetch.mock.calls[0][0];
    expect(config.queryName).toBe('GetSystemMethod');
    expect(config.tableName).toBe('systemmethod');
    expect(Array.isArray(config.columns)).toBe(true);
    expect(config.columns).toHaveLength(3);
    expect(config.headerMapping).toEqual({ Id: 'id', Key: 'key', Label: 'label' });
    expect(config.pageSize).toBe(500);

    // exercise rowToDto (converts null/undefined -> '', stringifies values)
    const rowToDto = config.rowToDto as (r: any) => SystemMethodDto;
    const dto = rowToDto({ Id: null, Key: undefined, Label: 123 });
    expect(dto).toEqual({ Id: '', Key: '', Label: '123' });

    // exercise mapDtoToModel (maps Id/Key/Label -> id/key/label and stringifies)
    const mapDtoToModel = config.mapDtoToModel as (d: SystemMethodDto) => SystemMethodModel;
    const model = mapDtoToModel({ Id: '2', Key: 'kk', Label: null as any });
    expect(model).toEqual({ id: '2', key: 'kk', label: '' });
  });

  it('rowToDto stringifies non-string values and uses empty strings for missing properties', async () => {
    mockedFetch.mockResolvedValue([]);
    await systemMethodService.fetchSystemMethods();
    const config = mockedFetch.mock.calls[0][0];
    const rowToDto = config.rowToDto as (r: any) => SystemMethodDto;
    expect(rowToDto({})).toEqual({ Id: '', Key: '', Label: '' });
    expect(rowToDto({ Id: 0, Key: false, Label: { nested: 'x' } })).toEqual({ Id: '0', Key: 'false', Label: '[object Object]' });

    // exercise mapDtoToModel for missing and falsy values (covers nullish and non-nullish branches)
    const mapDtoToModel = config.mapDtoToModel as (d: SystemMethodDto) => SystemMethodModel;
    expect(mapDtoToModel({ Id: null as any, Key: undefined as any, Label: 'lbl' })).toEqual({ id: '', key: '', label: 'lbl' });
    expect(mapDtoToModel({ Id: 0 as any, Key: false as any, Label: 'lbl2' })).toEqual({ id: '0', key: 'false', label: 'lbl2' });
  });

  it('default export contains fetchSystemMethods function', () => {
    expect(typeof systemMethodService.fetchSystemMethods).toBe('function');
  });
});
