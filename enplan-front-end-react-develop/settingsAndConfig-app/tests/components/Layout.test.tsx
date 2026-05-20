import React from 'react';
import { render, screen, cleanup } from '@testing-library/react';

// Mock MUI Box and Container so `sx` prop is exposed as inline `style` and className is preserved.
jest.mock('@mui/material', () => {
  const actual = jest.requireActual('@mui/material');
  return {
    __esModule: true,
    ...actual,
    Box: ({ sx, children, className, ...rest }: any) => React.createElement('div', { 'data-testid': 'box', 'data-sx': JSON.stringify(sx || {}), className, ...rest }, children),
    Container: ({ children, maxWidth, sx, ...rest }: any) => React.createElement('div', { 'data-testid': 'container', ...rest }, children),
  };
});

// Mock the lazy-loaded FormHeader and NotificationAlert modules so they resolve synchronously in tests.
jest.mock('commonApp/FormHeader', () => ({
  __esModule: true,
  default: (props: any) => {
    const {
      title,
      isFormModified,
      isSaveLoading,
      isSaveDisabled,
      isNextDisabled,
      onBack,
      onReset,
      onCancel,
      onSave,
      onNext,
    } = props;
    // store last received props for easier inspection in tests
    (globalThis as any).__LAST_FORMHEADER_PROPS__ = props;

    return React.createElement('div', { 'data-testid': 'form-header' }, String(title || ''));
  },
}));

jest.mock('commonApp/NotificationAlert', () => ({
  __esModule: true,
  default: (props: any) => React.createElement('div', {
    'data-testid': 'notification',
    'data-open': String(props.open),
    'data-variant': props.variant,
    'data-title': props.title,
    'data-message': props.message,
  }),
}));

// Replace React.lazy so dynamic import paths used in the component return the mocked modules synchronously.
const ReactModule = require('react') as typeof React;
const realLazy = ReactModule.lazy;
let FormPageLayout: any;
beforeAll(() => {
  jest.spyOn(ReactModule, 'lazy').mockImplementation((factory: any) => {
    const src = factory.toString();
    // try to extract module path from common patterns
    let path: string | null = null;
    const importMatch = src.match(/import\(['"`](.+?)['"`]\)/);
    if (importMatch) path = importMatch[1];
    else {
      const idx = src.indexOf('commonApp/');
      if (idx !== -1) {
        // find surrounding quotes
        const before = Math.max(src.lastIndexOf('\"', idx), src.lastIndexOf("'", idx));
        const quote = src[before];
        const after = src.indexOf(quote, idx);
        if (before !== -1 && after !== -1) path = src.slice(before + 1, after);
      }
    }

    if (path) {
      try {
        const mod = jest.requireMock(path);
        return mod.default || mod;
      } catch (err) {
        // fallback to trying to require the path directly
        try {
          // eslint-disable-next-line @typescript-eslint/no-var-requires
          const mod = require(path);
          return mod.default || mod;
        } catch (e) {
          // Log both errors for debugging and maintainability
          // eslint-disable-next-line no-console
          console.error('Failed to mock module:', path, '\nrequireMock error:', err, '\nrequire error:', e);
          // Optionally, rethrow or handle as needed
          // throw e;
          return factory;
        }
      }
    }

    return factory;
  }) as any;

  // require the component after lazy has been overridden so React.lazy resolves to our mocks
  FormPageLayout = require('../../src/components/layout/FormPageLayout').default;
});

afterAll(() => {
  // restore original lazy implementation
  (ReactModule.lazy as any).mockRestore?.();
  // ensure cleanup of rendered trees
  cleanup();
});

// Import is performed in beforeAll after lazy override

describe('FormPageLayout', () => {
  afterEach(() => {
    cleanup();
    // reset pathname between tests
    window.history.pushState({}, 'test', '/');
  });

  test('renders correctly when NOT in admin app (isInAdminApp=false)', () => {
    window.history.pushState({}, 'not-admin', '/some/other/path');

    render(
      React.createElement(FormPageLayout, { title: 'My Title' }, React.createElement('div', { 'data-testid': 'child' }, 'child'))
    );

    // FormHeader should be present and receive title and default boolean props
    const header = screen.getByTestId('form-header');
    expect(header).toBeInTheDocument();
    expect(header).toHaveTextContent('My Title');
    // isFormModified was not provided -> should be false (coerced with !!)
    expect((globalThis as any).__LAST_FORMHEADER_PROPS__.isFormModified).toBeFalsy();
    // ensure mock recorded exact props including title
    expect((globalThis as any).__LAST_FORMHEADER_PROPS__.title).toBe('My Title');

    // Ensure layout boxes render (header + scrollable)
    const boxes = screen.getAllByTestId('box');
    expect(boxes.length).toBeGreaterThanOrEqual(2);

    // Container and child should render
    expect(screen.getByTestId('container')).toBeInTheDocument();
    expect(screen.getByTestId('child')).toBeInTheDocument();

    // Notification alert should be rendered with provided props
    const notif = screen.getByTestId('notification');
    expect(notif).toHaveAttribute('data-open', 'false');
    expect(notif).toHaveAttribute('data-variant', 'success');
  });

  test('renders correctly when IN admin app (isInAdminApp=true) and forwards callbacks and flags', () => {
    window.history.pushState({}, 'admin', '/admin/settings-and-config/section');

    const onBack = jest.fn();
    const onReset = jest.fn();
    const onCancel = jest.fn();
    const onSave = jest.fn();
    const onNext = jest.fn();

    render(
      React.createElement(
        FormPageLayout,
        {
          title: 'Admin Title',
          onBack,
          onReset,
          onCancel,
          onSave,
          onNext,
          isFormModified: true,
          isSaveLoading: true,
          isSaveDisabled: true,
          isNextDisabled: true,
        },
        React.createElement('div', { 'data-testid': 'child-admin' }, 'admin-child')
      )
    );

    const header = screen.getByTestId('form-header');
    expect(header).toHaveTextContent('Admin Title');
    expect((globalThis as any).__LAST_FORMHEADER_PROPS__.title).toBe('Admin Title');
    expect((globalThis as any).__LAST_FORMHEADER_PROPS__.isFormModified).toBeTruthy();
    expect((globalThis as any).__LAST_FORMHEADER_PROPS__.isSaveLoading).toBeTruthy();
    expect((globalThis as any).__LAST_FORMHEADER_PROPS__.isSaveDisabled).toBeTruthy();
    expect((globalThis as any).__LAST_FORMHEADER_PROPS__.isNextDisabled).toBeTruthy();
    // All callbacks should be truthy (presence confirmed)
    expect(typeof (globalThis as any).__LAST_FORMHEADER_PROPS__.onBack).toBe('function');
    expect(typeof (globalThis as any).__LAST_FORMHEADER_PROPS__.onReset).toBe('function');
    expect(typeof (globalThis as any).__LAST_FORMHEADER_PROPS__.onCancel).toBe('function');
    expect(typeof (globalThis as any).__LAST_FORMHEADER_PROPS__.onSave).toBe('function');
    expect(typeof (globalThis as any).__LAST_FORMHEADER_PROPS__.onNext).toBe('function');

    // Ensure layout boxes render (header + scrollable)
    const boxes = screen.getAllByTestId('box');
    expect(boxes.length).toBeGreaterThanOrEqual(2);

    // Child present
    expect(screen.getByTestId('child-admin')).toBeInTheDocument();
  });
});
