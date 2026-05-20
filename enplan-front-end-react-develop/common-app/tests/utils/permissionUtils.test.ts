import defaultHasSessionPermission, {
  getSessionSelectedPermissions,
  hasSessionPermission,
} from '../../src/utils/permissionUtils';

describe('permissionUtils', () => {
  let originalSessionStorage: any;
  let warnSpy: jest.SpyInstance;

  beforeEach(() => {
    originalSessionStorage = (global as any).sessionStorage;
    warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
  });

  afterEach(() => {
    warnSpy.mockRestore();
    (global as any).sessionStorage = originalSessionStorage;
    jest.restoreAllMocks();
  });

  test('returns empty set when sessionStorage has no userPermissions', () => {
    (global as any).sessionStorage = { getItem: jest.fn().mockReturnValue(null) };
    expect(getSessionSelectedPermissions()).toEqual(new Set());
    expect(hasSessionPermission('any')).toBe(false);
  });

  test('parses numeric and string permissions and hasSessionPermission works (including default export)', () => {
    const payload = JSON.stringify({ selectedPermissions: [1, '2', 'admin'] });
    (global as any).sessionStorage = { getItem: jest.fn().mockReturnValue(payload) };

    const perms = getSessionSelectedPermissions();
    expect(perms instanceof Set).toBe(true);
    expect(perms.has('1')).toBe(true);
    expect(perms.has('2')).toBe(true);
    expect(perms.has('admin')).toBe(true);

    // named export
    expect(hasSessionPermission('admin')).toBe(true);
    expect(hasSessionPermission('missing')).toBe(false);

    // default export should be the same function
    expect(defaultHasSessionPermission('2')).toBe(true);
  });

  test('returns empty set when parsed object missing selectedPermissions or it is not an array', () => {
    (global as any).sessionStorage = { getItem: jest.fn().mockReturnValue(JSON.stringify({})) };
    expect(getSessionSelectedPermissions()).toEqual(new Set());

    (global as any).sessionStorage = { getItem: jest.fn().mockReturnValue(JSON.stringify({ selectedPermissions: 'nope' })) };
    expect(getSessionSelectedPermissions()).toEqual(new Set());
  });

  test('invalid JSON triggers catch and logs a warning', () => {
    (global as any).sessionStorage = { getItem: jest.fn().mockReturnValue('not-json') };
    expect(getSessionSelectedPermissions()).toEqual(new Set());
    expect(warnSpy).toHaveBeenCalledTimes(1);
  });

  test('sessionStorage.getItem throwing is handled and logs a warning', () => {
    (global as any).sessionStorage = { getItem: jest.fn().mockImplementation(() => { throw new Error('boom'); }) };
    expect(getSessionSelectedPermissions()).toEqual(new Set());
    expect(warnSpy).toHaveBeenCalledTimes(1);
  });
});
