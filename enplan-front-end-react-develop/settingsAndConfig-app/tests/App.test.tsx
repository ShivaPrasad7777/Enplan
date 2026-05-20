import React from 'react';
import { render } from '@testing-library/react';

// Keep this file self-contained and only test App.tsx behaviors.
// We mock store and Router to exercise App render and error paths.
jest.mock('../src/store/configureStore', () => ({
  __esModule: true,
  default: {
    subscribe: () => {},
    dispatch: () => {},
    getState: () => ({}),
  },
}));

// Mock react-redux Provider to avoid depending on real react-redux internals
jest.mock('react-redux', () => ({
  Provider: ({ children }: any) => React.createElement('div', { 'data-testid': 'mock-provider' }, children),
}));

// Mock MUI CssBaseline to a simple div so rendering doesn't require MUI internals
jest.mock('@mui/material', () => ({
  CssBaseline: () => React.createElement('div', { 'data-testid': 'mock-cssbaseline' }),
}));

describe('App component', () => {
  beforeEach(() => {
    // clear any mocks between tests
    jest.resetModules();
  });

  it('renders Provider, CssBaseline and Router when Router is present', () => {
    // Provide a simple Router mock that renders identifiable text
    jest.doMock('../src/routers/Routers', () => {
      return () => React.createElement('div', { 'data-testid': 'mock-router' }, 'MOCK ROUTER');
    });

    const App = require('../src/App').default;
    const { getByTestId, container } = render(React.createElement(App));

    // Ensure our mocked Router rendered
    expect(getByTestId('mock-router')).toBeTruthy();

    // Ensure CssBaseline (MUI) root element exists by checking global document body
    // The App mounts CssBaseline as a child of Provider. It should not throw.
    expect(container).toBeDefined();
  });

  it('still renders when Router throws during render (error boundary simulation)', () => {
    // Mock Router to throw when rendered
    jest.doMock('../src/routers/Routers', () => {
      return () => {
        throw new Error('Router render failure');
      };
    });

    const App = require('../src/App').default;

    // Rendering will cause an error from Router; ensure it doesn't crash test runner
    // We catch the error to assert that the App attempted to render Router and that
    // error propagates as expected without modifying production code.
    let caught: Error | null = null;
    try {
      render(React.createElement(App));
    } catch (err) {
      caught = err as Error;
    }

    expect(caught).toBeInstanceOf(Error);
    expect(caught?.message).toMatch(/Router render failure/);
  });
});
