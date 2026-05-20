import { cleanup } from '@testing-library/react';

describe('src/store/configureStore', () => {
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.resetModules();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleErrorSpy.mockRestore();
    cleanup();
  });

  it('loads the store and exposes dispatch/getState', async () => {
    const mod = await import('../../src/store/configureStore');
    const store = mod.default;
    expect(store).toBeDefined();
    expect(typeof store.dispatch).toBe('function');
    expect(typeof store.getState).toBe('function');

    // importing the module with an empty reducer triggers a Redux warning
    expect(consoleErrorSpy).toHaveBeenCalled();
  });

  it('allows dispatching a simple action without throwing', async () => {
    const mod = await import('../../src/store/configureStore');
    const store = mod.default;
    expect(() => store.dispatch({ type: 'TEST/NOOP' } as any)).not.toThrow();
  });
});
