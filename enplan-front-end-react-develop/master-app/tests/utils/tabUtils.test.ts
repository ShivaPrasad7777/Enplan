import { jest } from '@jest/globals';

describe('master-app src/utils/tabUtils wrapper', () => {
  const MASTER = '../../src/utils/tabUtils';

  afterEach(() => {
    jest.resetModules();
    jest.restoreAllMocks();
  });

  it('forwards args and options to shared createTabStyles (active)', () => {
    const calls: any[] = [];
    jest.doMock(
      'commonApp/tabUtils',
      () => ({
        createTabStyles: (isActive: boolean, marginLeft: any, options: any) => {
          calls.push({ isActive, marginLeft, options });
          return { mocked: true, isActive, marginLeft, options };
        },
      }),
      { virtual: true }
    );

    const { createTabStyles } = require(MASTER);
    const result = createTabStyles(true, '10px');

    expect(calls.length).toBe(1);
    expect(calls[0]).toEqual({
      isActive: true,
      marginLeft: '10px',
      options: { hover: true, underlineUseWidth: false },
    });
    expect(result).toEqual({
      mocked: true,
      isActive: true,
      marginLeft: '10px',
      options: { hover: true, underlineUseWidth: false },
      transition: 'none',
    });
  });

  it('forwards args and options to shared createTabStyles (inactive)', () => {
    const calls: any[] = [];
    jest.doMock(
      'commonApp/tabUtils',
      () => ({
        createTabStyles: (isActive: boolean, marginLeft: any, options: any) => {
          calls.push({ isActive, marginLeft, options });
          return { mocked: true, isActive, marginLeft, options };
        },
      }),
      { virtual: true }
    );

    const { createTabStyles } = require(MASTER);
    const result = createTabStyles(false, '0px');

    expect(calls.length).toBe(1);
    expect(calls[0]).toEqual({
      isActive: false,
      marginLeft: '0px',
      options: { hover: true, underlineUseWidth: false },
    });
    expect(result).toEqual({
      mocked: true,
      isActive: false,
      marginLeft: '0px',
      options: { hover: true, underlineUseWidth: false },
      transition: 'none',
    });
  });

  it('propagates exceptions from shared implementation', () => {
    const err = new Error('shared failure');
    jest.doMock(
      'commonApp/tabUtils',
      () => ({
        createTabStyles: () => {
          throw err;
        },
      }),
      { virtual: true }
    );

    const { createTabStyles } = require(MASTER);

    expect(() => createTabStyles(true, '5px')).toThrow(err);
  });

  it('passes through undefined marginLeft', () => {
    const calls: any[] = [];
    jest.doMock(
      'commonApp/tabUtils',
      () => ({
        createTabStyles: (isActive: boolean, marginLeft: any, options: any) => {
          calls.push({ isActive, marginLeft, options });
          return { mocked: true, isActive, marginLeft, options };
        },
      }),
      { virtual: true }
    );

    const { createTabStyles } = require(MASTER);
    const result = createTabStyles(true, undefined as any);

    expect(calls.length).toBe(1);
    expect(calls[0]).toEqual({
      isActive: true,
      marginLeft: undefined,
      options: { hover: true, underlineUseWidth: false },
    });
    expect(result.marginLeft).toBe(undefined);
  });

  it('accepts non-string marginLeft values', () => {
    const calls: any[] = [];
    jest.doMock(
      'commonApp/tabUtils',
      () => ({
        createTabStyles: (isActive: boolean, marginLeft: any, options: any) => {
          calls.push({ isActive, marginLeft, options });
          return { mocked: true, isActive, marginLeft, options };
        },
      }),
      { virtual: true }
    );

    const { createTabStyles } = require(MASTER);
    const result = createTabStyles(false, 0 as any);

    expect(calls.length).toBe(1);
    expect(calls[0].marginLeft).toBe(0);
    expect(result.marginLeft).toBe(0);
  });

  it('handles non-object result from shared implementation', () => {
    jest.doMock(
      'commonApp/tabUtils',
      () => ({
        createTabStyles: () => null,
      }),
      { virtual: true }
    );

    const { createTabStyles } = require(MASTER);
    const result = createTabStyles(true, '2px');

    expect(result).toBeNull();
  });
});
