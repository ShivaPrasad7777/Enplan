import {
  getUserPermissions,
  hasPermission,
  hasConfigSettingsPermission,
  UserPermissions,
} from '../../src/utils/permissionUtils';

describe('permissionUtils', () => {
  const key = 'userPermissions';

  beforeEach(() => {
    sessionStorage.clear();
    jest.restoreAllMocks();
  });

  test('getUserPermissions returns null when not set', () => {
    expect(getUserPermissions()).toBeNull();
  });

  test('getUserPermissions parses stored JSON', () => {
    const perms: UserPermissions = {
      activeModule: 'settings',
      selectedPermissions: ['A', 'B'],
    };
    sessionStorage.setItem(key, JSON.stringify(perms));
    expect(getUserPermissions()).toEqual(perms);
  });

  test('getUserPermissions returns null and logs on invalid JSON', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    sessionStorage.setItem(key, '{ invalid json');
    expect(getUserPermissions()).toBeNull();
    expect(spy).toHaveBeenCalled();
  });

  test('getUserPermissions returns null and logs when sessionStorage.getItem throws', () => {
    const spy = jest.spyOn(console, 'error').mockImplementation(() => {});
    jest.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('session failure');
    });
    expect(getUserPermissions()).toBeNull();
    expect(spy).toHaveBeenCalled();
    (Storage.prototype.getItem as jest.Mock).mockRestore();
  });

  test('hasPermission returns true when permission present', () => {
    const perms: UserPermissions = { selectedPermissions: ['X', 'Y'] };
    sessionStorage.setItem(key, JSON.stringify(perms));
    expect(hasPermission('X')).toBe(true);
  });

  test('hasPermission returns false when permission absent', () => {
    const perms: UserPermissions = { selectedPermissions: ['X'] };
    sessionStorage.setItem(key, JSON.stringify(perms));
    expect(hasPermission('Z')).toBe(false);
  });

  test('hasPermission returns false when no permissions stored', () => {
    // no sessionStorage item set
    expect(hasPermission('ANY')).toBe(false);
  });

  test('hasPermission handles missing selectedPermissions property', () => {
    const perms = { activeModule: 'something' } as UserPermissions;
    sessionStorage.setItem(key, JSON.stringify(perms));
    // selectedPermissions should default to [] and not throw
    expect(hasPermission('FOO')).toBe(false);
  });

  test('hasConfigSettingsPermission checks CONFIG_SETTINGS', () => {
    const perms: UserPermissions = { selectedPermissions: ['CONFIG_SETTINGS'] };
    sessionStorage.setItem(key, JSON.stringify(perms));
    expect(hasConfigSettingsPermission()).toBe(true);
  });

  test('hasConfigSettingsPermission returns false when not present', () => {
    const perms: UserPermissions = { selectedPermissions: ['OTHER'] };
    sessionStorage.setItem(key, JSON.stringify(perms));
    expect(hasConfigSettingsPermission()).toBe(false);
  });
});
