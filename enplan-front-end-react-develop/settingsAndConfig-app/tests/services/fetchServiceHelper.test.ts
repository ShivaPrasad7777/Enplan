import { jest } from '@jest/globals';
import axios from 'axios';

jest.mock('axios');

import { executeQueryAndParse } from '../../src/services/fetchServiceHelper';

describe('fetchServiceHelper.executeQueryAndParse', () => {
  const OLD_ENV = process.env;
  let consoleErrorSpy: jest.SpiedFunction<typeof console.error>;

  beforeEach(() => {
    jest.resetAllMocks();
    process.env = { ...OLD_ENV };
    process.env.REACT_APP_DATA_API_URL = 'http://base';
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    process.env = OLD_ENV;
    consoleErrorSpy.mockRestore();
  });

  test('returns empty array and logs when REACT_APP_DATA_API_URL is missing', async () => {
    delete process.env.REACT_APP_DATA_API_URL;

    const result = await executeQueryAndParse({}, 'any', () => [], undefined);

    expect(result).toEqual([]);
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'executeQueryAndParse: REACT_APP_DATA_API_URL environment variable is required'
    );
  });

  test('returns empty array and logs when axios.post throws', async () => {
    (axios.post as jest.Mock).mockRejectedValue(new Error('network'));

    const result = await executeQueryAndParse({}, 'k', () => [], undefined);

    expect(result).toEqual([]);
    expect(consoleErrorSpy).toHaveBeenCalledWith(
      'executeQueryAndParse: API call failed:',
      expect.any(Error)
    );
  });

  test('extracts mapped models from data.value.records when status Ok', async () => {
    const records = [{ foo: 'bar' }];
    const mapped = [{ mapped: true }];
    (axios.post as jest.Mock).mockResolvedValue({ data: { status: 'Ok', data: [{ key: 'K', value: { records } }] } });

    const mapRecordsToModels = jest.fn().mockReturnValue(mapped);

    const result = await executeQueryAndParse({}, 'K', mapRecordsToModels, undefined);

    expect(mapRecordsToModels).toHaveBeenCalledWith(records);
    expect(result).toBe(mapped);
  });

  test('uses parseCsvAndMap when csvData length > 1', async () => {
    const csvData = ['h', 'r1', 'r2'];
    const parsed = [{ csv: true }];
    (axios.post as jest.Mock).mockResolvedValue({ data: { status: 'Ok', data: [{ key: 'CSV', value: { csvData } }] } });

    const parseCsvAndMap = jest.fn().mockReturnValue(parsed);
    const mapRecordsToModels = jest.fn();

    const result = await executeQueryAndParse({}, 'CSV', mapRecordsToModels, parseCsvAndMap);

    expect(parseCsvAndMap).toHaveBeenCalledWith(csvData);
    expect(result).toBe(parsed);
    expect(mapRecordsToModels).not.toHaveBeenCalled();
  });

  test('maps when data.value is an array', async () => {
    const valArray = [{ id: 1 }];
    const mapped = [{ m: 1 }];
    (axios.post as jest.Mock).mockResolvedValue({ data: { status: 'Ok', data: [{ key: 'ARR', value: valArray }] } });

    const mapRecordsToModels = jest.fn().mockReturnValue(mapped);

    const result = await executeQueryAndParse({}, 'ARR', mapRecordsToModels, undefined);

    expect(mapRecordsToModels).toHaveBeenCalledWith(valArray);
    expect(result).toBe(mapped);
  });

  test('falls back to sqlResults shape when status not Ok', async () => {
    const sqlRec = [{ x: 1 }];
    const mapped = [{ ok: true }];
    (axios.post as jest.Mock).mockResolvedValue({ data: { status: 'Bad', sqlResults: [{ records: sqlRec }] } });

    const mapRecordsToModels = jest.fn().mockReturnValue(mapped);

    const result = await executeQueryAndParse({}, 'nope', mapRecordsToModels, undefined);

    expect(mapRecordsToModels).toHaveBeenCalledWith(sqlRec);
    expect(result).toBe(mapped);
  });

  test('falls back to results shape when sqlResults missing', async () => {
    const rec = [{ y: 2 }];
    const mapped = [{ res: true }];
    (axios.post as jest.Mock).mockResolvedValue({ data: { results: [{ records: rec }] } });

    const mapRecordsToModels = jest.fn().mockReturnValue(mapped);

    const result = await executeQueryAndParse({}, 'nope', mapRecordsToModels, undefined);

    expect(mapRecordsToModels).toHaveBeenCalledWith(rec);
    expect(result).toBe(mapped);
  });

  test('falls back to root.records shape when other shapes missing', async () => {
    const rec = [{ z: 3 }];
    const mapped = [{ root: true }];
    (axios.post as jest.Mock).mockResolvedValue({ data: { records: rec } });

    const mapRecordsToModels = jest.fn().mockReturnValue(mapped);

    const result = await executeQueryAndParse({}, 'nope', mapRecordsToModels, undefined);

    expect(mapRecordsToModels).toHaveBeenCalledWith(rec);
    expect(result).toBe(mapped);
  });

  test('returns empty array when nothing found in data or root shapes', async () => {
    (axios.post as jest.Mock).mockResolvedValue({ data: { status: 'Ok', data: [{ key: 'other', value: {} }] } });

    const mapRecordsToModels = jest.fn();

    const result = await executeQueryAndParse({}, 'missing', mapRecordsToModels, undefined);

    expect(result).toEqual([]);
    expect(mapRecordsToModels).not.toHaveBeenCalled();
  });
});
