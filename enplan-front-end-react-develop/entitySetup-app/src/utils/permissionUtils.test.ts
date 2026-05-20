/* eslint-disable @typescript-eslint/no-var-requires */
describe('entitySetup-app/src/utils/permissionUtils re-exports', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  test('re-exports named functions and default references named hasSessionPermission', () => {
    const getSessionSelectedPermissionsMock = jest.fn(() => ['A', 'B']);
    const hasSessionPermissionMock = jest.fn((p: string) => p === 'X');

    jest.doMock('../../../common-app/src/utils/permissionUtils', () => ({
      getSessionSelectedPermissions: getSessionSelectedPermissionsMock,
      hasSessionPermission: hasSessionPermissionMock
    }));

    // require fresh module so our mock is used
    const mod = require('./permissionUtils');

    expect(mod.getSessionSelectedPermissions).toBe(getSessionSelectedPermissionsMock);
    expect(mod.hasSessionPermission).toBe(hasSessionPermissionMock);
    // default export should be the same reference as named hasSessionPermission
    expect(mod.default).toBe(hasSessionPermissionMock);

    // calling default should call underlying mock
    expect(mod.default('X')).toBe(true);
    expect(hasSessionPermissionMock).toHaveBeenCalledWith('X');
  });

  test('when common module only provides default export the named imports are undefined', () => {
    const defaultOnly = jest.fn(() => false);
    jest.doMock('../../../common-app/src/utils/permissionUtils', () => ({
      default: defaultOnly
    }));

    const mod = require('./permissionUtils');

    expect(mod.getSessionSelectedPermissions).toBeUndefined();
    expect(mod.hasSessionPermission).toBeUndefined();
    // since named import was undefined, this module's default is undefined
    expect(mod.default).toBeUndefined();
  });

  test('when common module exports nothing the re-exports are undefined', () => {
    jest.doMock('../../../common-app/src/utils/permissionUtils', () => ({}));

    const mod = require('./permissionUtils');

    expect(mod.getSessionSelectedPermissions).toBeUndefined();
    expect(mod.hasSessionPermission).toBeUndefined();
    expect(mod.default).toBeUndefined();
  });

  test('propagates exceptions thrown by underlying hasSessionPermission', () => {
    const throwing = jest.fn(() => {
      throw new Error('boom');
    });

    jest.doMock('../../../common-app/src/utils/permissionUtils', () => ({
      getSessionSelectedPermissions: jest.fn(),
      hasSessionPermission: throwing
    }));

    const mod = require('./permissionUtils');

    expect(() => mod.default()).toThrow('boom');
    expect(throwing).toHaveBeenCalled();
  });
});
