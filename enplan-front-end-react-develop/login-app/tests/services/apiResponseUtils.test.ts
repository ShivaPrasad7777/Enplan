/* eslint-disable @typescript-eslint/no-var-requires */
jest.mock('commonApp/apiServiceUtils', () => ({ parseCsvToDtos: jest.fn() }));

import { parseCsvToDtos } from 'commonApp/apiServiceUtils';
import * as api from '../../src/services/apiResponseUtils';

describe('apiResponseUtils', () => {
  afterEach(() => {
    jest.resetAllMocks();
    delete process.env.REACT_APP_DATA_API_URL;
  });

  test('getDataApiUrl returns DATA_API_PATH when env not set', () => {
    expect(api.getDataApiUrl()).toBe(api.DATA_API_PATH);
  });

  test('getDataApiUrl uses REACT_APP_DATA_API_URL when set', () => {
    process.env.REACT_APP_DATA_API_URL = 'http://example.com';
    expect(api.getDataApiUrl()).toBe('http://example.com' + api.DATA_API_PATH);
  });

  test('buildMappingFromCols only maps items with output and aliasName', () => {
    const cols = [
      { output: true, aliasName: 'a' },
      { output: false, aliasName: 'b' },
      { output: true },
      { aliasName: 'c' }
    ];
    expect(api.buildMappingFromCols(cols)).toEqual({ a: 'a' });
  });

  test('extractRecordsFromRoot returns records when entry has value.records', () => {
    const root = { data: [{ key: 'k', value: { records: [{ id: 1 }] } }] };
    expect(api.extractRecordsFromRoot(root, 'k', [])).toEqual([{ id: 1 }]);
  });

  test('extractRecordsFromRoot parses csvData using parseCsvToDtos', () => {
    (parseCsvToDtos as jest.Mock).mockReturnValue([{ csv: 1 }]);
    const cols = [{ output: true, aliasName: 'x' }];
    const root = { data: [{ key: 'kc', value: { csvData: ['r1', 'r2'] } }] };
    const res = api.extractRecordsFromRoot(root, 'kc', cols);
    expect(parseCsvToDtos).toHaveBeenCalledWith(['r1', 'r2'], { x: 'x' }, expect.any(Function));
    expect(res).toEqual([{ csv: 1 }]);
  });

  test('extractRecordsFromRoot returns entry value when it is an array', () => {
    const root = { data: [{ key: 'ka', value: [1, 2, 3] }] };
    expect(api.extractRecordsFromRoot(root, 'ka', [])).toEqual([1, 2, 3]);
  });

  test('extractRecordsFromRoot falls back to sqlResults[0].records when no data match', () => {
    const root = { sqlResults: [{ records: [{ fallback: true }] }] };
    expect(api.extractRecordsFromRoot(root, null, [])).toEqual([{ fallback: true }]);
  });

  test('resolveString returns first present key as string', () => {
    const obj = { a: undefined, b: null, c: 123, d: 'ok' } as any;
    expect(api.resolveString(obj, 'a', 'b', 'c', 'd')).toBe('123');
  });

  describe('resolveBool', () => {
    test('handles boolean and numeric inputs', () => {
      expect(api.resolveBool({ f: true }, 'f')).toBe(true);
      expect(api.resolveBool({ n: 1 }, 'n')).toBe(true);
      expect(api.resolveBool({ n: 0 }, 'n')).toBe(false);
    });

    test('handles string truthy and falsy variants', () => {
      expect(api.resolveBool({ s: 'true' }, 's')).toBe(true);
      expect(api.resolveBool({ s: ' 1 ' }, 's')).toBe(true);
      expect(api.resolveBool({ s: 'T' }, 's')).toBe(true);
      expect(api.resolveBool({ s: 'YeS' }, 's')).toBe(true);
      expect(api.resolveBool({ s: 'no' }, 's')).toBe(false);
      expect(api.resolveBool({}, 'missing')).toBe(false);
    });
  });

  describe('resolveJsonField', () => {
    test('returns null for undefined, null or empty string', () => {
      expect(api.resolveJsonField({}, 'x')).toBeNull();
      expect(api.resolveJsonField({ x: null }, 'x')).toBeNull();
      expect(api.resolveJsonField({ x: '' }, 'x')).toBeNull();
    });

    test('returns object as-is', () => {
      const obj = { a: 1 };
      expect(api.resolveJsonField({ j: obj }, 'j')).toBe(obj);
    });

    test('parses valid JSON strings and returns original for invalid JSON', () => {
      expect(api.resolveJsonField({ j: '{"a":2}' }, 'j')).toEqual({ a: 2 });
      const bad = '{a:2}';
      expect(api.resolveJsonField({ j: bad }, 'j')).toBe(bad);
    });

    test('returns non-string primitive unchanged', () => {
      expect(api.resolveJsonField({ j: 5 }, 'j')).toBe(5);
    });
  });

  test('safeSetSessionItem swallows storage errors', () => {
    const spy = jest.spyOn(sessionStorage, 'setItem').mockImplementation(() => { throw new Error('no'); });
    expect(() => api.safeSetSessionItem('k', { a: 1 })).not.toThrow();
    spy.mockRestore();
  });
});
