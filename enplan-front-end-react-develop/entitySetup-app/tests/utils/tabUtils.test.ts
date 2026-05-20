/* eslint-env jest */
describe('entitySetup-app/src/utils/tabUtils', () => {
  beforeEach(() => {
    jest.resetModules();
  });

  test('calls sharedCreateTabStyles with default options when options omitted', () => {
    const mockShared = jest.fn().mockReturnValue({ called: true });
    jest.doMock('commonApp/tabUtils', () => ({ createTabStyles: mockShared }), { virtual: true });

    const { createTabStyles } = require('../../src/utils/tabUtils');

    const res = createTabStyles(true, '8px');

    expect(mockShared).toHaveBeenCalledTimes(1);
    expect(mockShared).toHaveBeenCalledWith(true, '8px', { hover: true, underlineUseWidth: true });
    expect(res).toEqual({ called: true });
  });

  test('passes provided options through unchanged', () => {
    const mockShared = jest.fn().mockReturnValue('ok');
    jest.doMock('commonApp/tabUtils', () => ({ createTabStyles: mockShared }), { virtual: true });

    const { createTabStyles } = require('../../src/utils/tabUtils');

    const opts = { hover: false, extra: 123 };
    const res = createTabStyles(false, '', opts);

    expect(mockShared).toHaveBeenCalledWith(false, '', opts);
    expect(res).toBe('ok');
  });

  test('propagates errors thrown by the shared implementation', () => {
    const err = new Error('shared failure');
    const mockShared = jest.fn().mockImplementation(() => {
      throw err;
    });
    jest.doMock('commonApp/tabUtils', () => ({ createTabStyles: mockShared }), { virtual: true });

    const { createTabStyles } = require('../../src/utils/tabUtils');

    expect(() => createTabStyles(false, '0px')).toThrow(err);
    expect(mockShared).toHaveBeenCalledWith(false, '0px', { hover: true, underlineUseWidth: true });
  });

  test('treats null options as omitted and uses defaults', () => {
    const mockShared = jest.fn().mockReturnValue({ calledWith: 'defaults' });
    jest.doMock('commonApp/tabUtils', () => ({ createTabStyles: mockShared }), { virtual: true });

    const { createTabStyles } = require('../../src/utils/tabUtils');

    const res = createTabStyles(true, '4px', null);

    expect(mockShared).toHaveBeenCalledWith(true, '4px', { hover: true, underlineUseWidth: true });
    expect(res).toEqual({ calledWith: 'defaults' });
  });

  test('treats falsy options (false) as omitted and uses defaults; undefined marginLeft propagates', () => {
    const mockShared = jest.fn().mockReturnValue('result');
    jest.doMock('commonApp/tabUtils', () => ({ createTabStyles: mockShared }), { virtual: true });

    const { createTabStyles } = require('../../src/utils/tabUtils');

    const res = createTabStyles(false, undefined as any, false as any);

    expect(mockShared).toHaveBeenCalledWith(false, undefined, { hover: true, underlineUseWidth: true });
    expect(res).toBe('result');
  });

  test('passes empty object options through unchanged', () => {
    const mockShared = jest.fn().mockReturnValue({ ok: true });
    jest.doMock('commonApp/tabUtils', () => ({ createTabStyles: mockShared }), { virtual: true });

    const { createTabStyles } = require('../../src/utils/tabUtils');

    const opts: any = {};
    const res = createTabStyles(true, '2px', opts);

    expect(mockShared).toHaveBeenCalledWith(true, '2px', opts);
    expect(res).toEqual({ ok: true });
  });

  test('passes truthy non-object options through unchanged', () => {
    const mockShared = jest.fn().mockReturnValue('truthy');
    jest.doMock('commonApp/tabUtils', () => ({ createTabStyles: mockShared }), { virtual: true });

    const { createTabStyles } = require('../../src/utils/tabUtils');

    const res = createTabStyles(false, '1rem', true as any);

    expect(mockShared).toHaveBeenCalledWith(false, '1rem', true);
    expect(res).toBe('truthy');
  });
});
