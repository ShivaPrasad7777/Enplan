import axios from 'axios';

jest.mock('axios');

// Mock the common and local utility modules used by the service so we can
// control behavior and hit branches in mapping / error handling.
const createSqlQueryConfig = jest.fn(() => ({ dummy: true }));
const createApiPayload = jest.fn(() => ({ payload: true }));

jest.mock('commonApp/apiServiceUtils', () => ({
  createSqlQueryConfig: (a: any, b: any, c: any, d: any, e: any) => createSqlQueryConfig(a, b, c, d, e),
  createApiPayload: (p: any) => createApiPayload(p)
}));

const getDataApiUrl = jest.fn(() => 'http://fake-api');
const extractRecordsFromRoot = jest.fn();
const resolveString = jest.fn((r: any, key1: string, key2?: string) => r?.[key1] ?? r?.[key2] ?? null);
const resolveBool = jest.fn((r: any, key: string) => {
  const v = r?.[key];
  if (typeof v === 'string') return v === 'true';
  return Boolean(v);
});
const resolveJsonField = jest.fn((r: any, key: string) => {
  const v = r?.[key];
  try {
    if (typeof v === 'string') return JSON.parse(v);
  } catch (e) {
    console.debug('Ignored error invoking child component in test render:', e);
    return v;
  }
  return v;
});
const safeSetSessionItem = jest.fn();

jest.mock('../../src/services/apiResponseUtils', () => ({
  getDataApiUrl: () => getDataApiUrl(),
  extractRecordsFromRoot: (root: any, name: string, cols: any) => extractRecordsFromRoot(root, name, cols),
  resolveString: (r: any, k1: string, k2?: string) => resolveString(r, k1, k2),
  resolveBool: (r: any, k: string) => resolveBool(r, k),
  resolveJsonField: (r: any, k: string) => resolveJsonField(r, k),
  safeSetSessionItem: (k: string, v: any) => safeSetSessionItem(k, v)
}));

import { fetchActiveModulePermissions } from '../../src/services/modulePermissionsService';

describe('modulePermissionsService.fetchActiveModulePermissions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('returns only active modules and saves module names to session', async () => {
    // prepare records with one active and one inactive
    const records = [
      { id: '1', module: 'ModA', submodules: '{"a":1}', permission_names: '["p"]', module_description: 'Desc', toggle_switch: true },
      { Id: '2', module: 'ModB', toggle_switch: false }
    ];

    extractRecordsFromRoot.mockReturnValue(records);
    (axios.post as jest.Mock).mockResolvedValue({ data: { some: 'root' } });

    const res = await fetchActiveModulePermissions();

    expect(Array.isArray(res)).toBe(true);
    expect(res.length).toBe(1);
    expect(res[0].module).toBe('ModA');
    // safeSetSessionItem should be called with only the module names present
    expect(safeSetSessionItem).toHaveBeenCalledTimes(1);
    expect((safeSetSessionItem as jest.Mock).mock.calls[0][0]).toBe('modulePermissions');
    expect((safeSetSessionItem as jest.Mock).mock.calls[0][1]).toEqual(['ModA']);
  });

  it('parses Id and defaults for missing module/description', async () => {
    const records = [
      { Id: '42', toggle_switch: 'true' } // string true and Id instead of id
    ];

    extractRecordsFromRoot.mockReturnValue(records);
    (axios.post as jest.Mock).mockResolvedValue({ data: {} });

    const res = await fetchActiveModulePermissions();

    expect(res.length).toBe(1);
    expect(res[0].id).toBe(42); // Number('42')
    expect(res[0].module).toBe(''); // resolveString returns null -> ''
    expect(res[0].module_description).toBeNull();
    expect(safeSetSessionItem).toHaveBeenCalledWith('modulePermissions', []);
  });

  it('returns empty array when extractRecordsFromRoot returns empty', async () => {
    extractRecordsFromRoot.mockReturnValue([]);
    (axios.post as jest.Mock).mockResolvedValue({ data: {} });

    const res = await fetchActiveModulePermissions();

    expect(res).toEqual([]);
    expect(safeSetSessionItem).not.toHaveBeenCalled();
  });

  it('returns empty array when axios throws', async () => {
    (axios.post as jest.Mock).mockRejectedValue(new Error('network error'));

    const res = await fetchActiveModulePermissions();

    expect(res).toEqual([]);
    expect(safeSetSessionItem).not.toHaveBeenCalled();
  });
});
