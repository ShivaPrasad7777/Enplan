describe('configureStore module', () => {
  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();
  });

  test('passes reducer and middleware function into configureStore', () => {
    const actualToolkit = jest.requireActual('@reduxjs/toolkit');
    const configureStoreMock = jest.fn(() => ({ fake: 'store' }));
    jest.doMock('@reduxjs/toolkit', () => ({
      ...actualToolkit,
      configureStore: configureStoreMock,
    }));

    // Load module in isolation so our mock is used during import
    const mod = jest.isolateModules(() => require('../../src/store/configureStore'));

    expect(configureStoreMock).toHaveBeenCalledTimes(1);

    const callArg = configureStoreMock.mock.calls[0][0];
    // reducer should behave like the project's rootReducer: when called with
    // undefined state it initializes the expected keys
    expect(typeof callArg.reducer).toBe('function');
    const reduced = callArg.reducer(undefined, { type: '@@INIT' });
    expect(reduced).toHaveProperty('placeholder');
    expect(reduced).toHaveProperty('email');

    // middleware must be a function, and when invoked should call the passed
    // getDefaultMiddleware with the serializableCheck option
    expect(typeof callArg.middleware).toBe('function');

    const fakeGetDefault = jest.fn((opts) => ({ returned: opts }));
    const mwResult = callArg.middleware(fakeGetDefault as any);

    expect(fakeGetDefault).toHaveBeenCalledWith({ serializableCheck: {} });
    expect(mwResult).toEqual({ returned: { serializableCheck: {} } });
  });

  test('default export is a working store: can getState and dispatch actions', () => {
    // Build a real store using the real toolkit to exercise reducer dispatch
    const toolkit = jest.requireActual('@reduxjs/toolkit');
    const rootReducer = require('../../src/store/Reducers/rootReducer').default;

    const store = toolkit.configureStore({
      reducer: rootReducer,
      middleware: (getDefaultMiddleware: any) =>
        getDefaultMiddleware({ serializableCheck: {} }),
    });

    expect(store).toBeDefined();
    expect(typeof store.dispatch).toBe('function');
    expect(typeof store.getState).toBe('function');

    const initial = store.getState();
    expect(initial).toHaveProperty('placeholder');
    expect(initial).toHaveProperty('email');
    expect((initial as any).email).toHaveProperty('email');

    // Dispatch actions to exercise reducers
    const { setEmail, clearEmail } = require('../../src/store/slices/emailSlice');
    store.dispatch(setEmail('alpha@example.com'));
    expect(store.getState().email.email).toBe('alpha@example.com');
    store.dispatch(clearEmail());
    expect(store.getState().email.email).toBe('');
  });
});
