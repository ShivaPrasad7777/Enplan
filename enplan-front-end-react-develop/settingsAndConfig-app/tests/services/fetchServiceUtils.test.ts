import { extractModelsFromExecuteSqlResponse } from '../../src/services/fetchServiceUtils';

describe('extractModelsFromExecuteSqlResponse', () => {
  const queryKey = 'myQuery';
  const headerMapping = { h: 'mapped' };
  const rowParser = (r: any) => r;

  it('returns empty array for falsy root', () => {
    expect(extractModelsFromExecuteSqlResponse(null as any, queryKey, jest.fn(), headerMapping, rowParser, jest.fn())).toEqual([]);
    expect(extractModelsFromExecuteSqlResponse(undefined as any, queryKey, jest.fn(), headerMapping, rowParser, jest.fn())).toEqual([]);
  });

  it('parses csvData when present and uses dtoToModel mapping', () => {
    const parseCsvToDtos = jest.fn(() => [{ id: 1 }, { id: 2 }]);
    const dtoToModel = jest.fn((d: any) => ({ modelId: d.id }));

    const root = {
      data: [
        { key: 'other', value: { csvData: ['h1,h2'] } },
        { key: queryKey, value: { csvData: ['h1,h2', 'r1', 'r2'] } },
      ],
    };

    const res = extractModelsFromExecuteSqlResponse(root, queryKey, parseCsvToDtos, headerMapping, rowParser, dtoToModel);
    expect(parseCsvToDtos).toHaveBeenCalledWith(root.data[1].value.csvData, headerMapping, rowParser);
    expect(dtoToModel).toHaveBeenCalledTimes(2);
    expect(res).toEqual([{ modelId: 1 }, { modelId: 2 }]);
  });

  it('skips csvData when length <= 1 and falls back to value.records', () => {
    const parseCsvToDtos = jest.fn();
    const dtoToModel = jest.fn((d: any) => ({ name: d.name }));

    const root = {
      data: [
        { key: queryKey, value: { csvData: ['only-header'], records: [{ name: 'r1' }, { name: 'r2' }] } },
      ],
    };

    const res = extractModelsFromExecuteSqlResponse(root, queryKey, parseCsvToDtos, headerMapping, rowParser, dtoToModel);
    expect(parseCsvToDtos).not.toHaveBeenCalled();
    expect(res).toEqual([{ name: 'r1' }, { name: 'r2' }]);
  });

  it('uses value when value itself is an array', () => {
    const dtoToModel = jest.fn((d: any) => ({ x: d.v }));
    const root = {
      data: [
        { key: queryKey, value: [{ v: 10 }, { v: 20 }] },
      ],
    };

    const res = extractModelsFromExecuteSqlResponse(root, queryKey, jest.fn(), headerMapping, rowParser, dtoToModel);
    expect(dtoToModel).toHaveBeenCalledTimes(2);
    expect(res).toEqual([{ x: 10 }, { x: 20 }]);
  });

  it('when data entry yields no models, falls back to sqlResults records', () => {
    const parseCsvToDtos = jest.fn(() => []); // parser returns no DTOs -> models length 0
    const dtoToModel = jest.fn((d: any) => ({ m: d.a }));

    const root = {
      data: [
        { key: queryKey, value: { csvData: ['h'], records: [] } },
      ],
      sqlResults: [ { records: [{ a: 5 }] } ],
    };

    const res = extractModelsFromExecuteSqlResponse(root, queryKey, parseCsvToDtos, headerMapping, rowParser, dtoToModel);
    expect(res).toEqual([{ m: 5 }]);
  });

  it('falls back to results when sqlResults missing', () => {
    const dtoToModel = jest.fn((d: any) => ({ val: d.z }));
    const root = {
      data: [],
      results: [ { records: [{ z: 99 }, { z: 100 }] } ],
    };

    const res = extractModelsFromExecuteSqlResponse(root, queryKey, jest.fn(), headerMapping, rowParser, dtoToModel);
    expect(res).toEqual([{ val: 99 }, { val: 100 }]);
  });

  it('falls back to root.records when other shapes missing', () => {
    const dtoToModel = jest.fn((d: any) => ({ k: d.k }));
    const root = {
      data: [],
      records: [{ k: 'a' }],
    };

    const res = extractModelsFromExecuteSqlResponse(root, queryKey, jest.fn(), headerMapping, rowParser, dtoToModel);
    expect(res).toEqual([{ k: 'a' }]);
  });

  it('returns empty array when nothing matches', () => {
    const dtoToModel = jest.fn();
    const root = { data: [{ key: 'other', value: {} }], someOther: true };
    const res = extractModelsFromExecuteSqlResponse(root, queryKey, jest.fn(), headerMapping, rowParser, dtoToModel);
    expect(res).toEqual([]);
  });
});
