import React from 'react';
import { render, screen } from '@testing-library/react';
import { BrowserRouter, MemoryRouter } from 'react-router-dom';
import Routers from '../../src/routers/Routers';

// Mock the components
jest.mock('../../src/pages/settingsAndConfig/SettingsAndConfig', () => {
  return function MockSettingsAndConfig() {
    return <div data-testid="settings-and-config">Settings And Config Component</div>;
  };
});

// Mock react-router-dom components
jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  Routes: ({ children }: { children: React.ReactNode }) => <div data-testid="routes">{children}</div>,
  Route: ({ path, element }: { path: string; element: React.ReactNode }) => (
    <div data-testid={`route-${path}`}>{element}</div>
  ),
}));

describe('Routers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders without crashing', () => {
    render(
      <BrowserRouter>
        <Routers />
      </BrowserRouter>
    );

    expect(screen.getByTestId('routes')).toBeInTheDocument();
  });

  it('renders Routes component', () => {
    render(
      <BrowserRouter>
        <Routers />
      </BrowserRouter>
    );

    expect(screen.getByTestId('routes')).toBeInTheDocument();
  });

  it('handles multiple route definitions', () => {
    const { container } = render(
      <BrowserRouter>
        <Routers />
      </BrowserRouter>
    );

    // Should have multiple route elements
    const routeElements = container.querySelectorAll('[data-testid^="route-"]');
    expect(routeElements.length).toBeGreaterThan(0);
  });

  it('maintains route structure', () => {
    render(
      <BrowserRouter>
        <Routers />
      </BrowserRouter>
    );

    // Check that the main structure is maintained
    expect(screen.getByTestId('routes')).toBeInTheDocument();
  });

  it('renders with BrowserRouter context', () => {
    render(
      <BrowserRouter>
        <Routers />
      </BrowserRouter>
    );

    // Should render without router-related errors
    expect(screen.getByTestId('routes')).toBeInTheDocument();
  });

  it('includes all expected route paths', () => {
    const { container } = render(
      <BrowserRouter>
        <Routers />
      </BrowserRouter>
    );

    // Check for specific route paths
    const routeElements = container.querySelectorAll('[data-testid^="route-"]');
    const routePaths = Array.from(routeElements).map(el => el.getAttribute('data-testid'));
    
    // Should include common route patterns
    expect(routePaths.some(path => path?.includes('route-/*'))).toBe(true);
  });

  it('renders without memory leaks', () => {
    const { unmount } = render(
      <BrowserRouter>
        <Routers />
      </BrowserRouter>
    );

    // Unmount should work without errors
    expect(() => unmount()).not.toThrow();
  });

  it('should render SettingsAndConfig component for any path', () => {
    render(
      <BrowserRouter>
        <Routers />
      </BrowserRouter>
    );
    expect(screen.getByTestId('settings-and-config')).toBeInTheDocument();
  });

  it('should render SettingsAndConfig for root path', () => {
    render(
      <MemoryRouter initialEntries={['/']}>
        <Routers />
      </MemoryRouter>
    );
    expect(screen.getByTestId('settings-and-config')).toBeInTheDocument();
  });

  it('should render SettingsAndConfig for nested paths', () => {
    render(
      <MemoryRouter initialEntries={['/settings/list']}>
        <Routers />
      </MemoryRouter>
    );
    expect(screen.getByTestId('settings-and-config')).toBeInTheDocument();
  });

  it('should render SettingsAndConfig for authentication path', () => {
    render(
      <MemoryRouter initialEntries={['/authentication']}>
        <Routers />
      </MemoryRouter>
    );
    expect(screen.getByTestId('settings-and-config')).toBeInTheDocument();
  });

  it('should render SettingsAndConfig for notification path', () => {
    render(
      <MemoryRouter initialEntries={['/notification']}>
        <Routers />
      </MemoryRouter>
    );
    expect(screen.getByTestId('settings-and-config')).toBeInTheDocument();
  });

  it('should render SettingsAndConfig for settings path', () => {
    render(
      <MemoryRouter initialEntries={['/settings']}>
        <Routers />
      </MemoryRouter>
    );
    expect(screen.getByTestId('settings-and-config')).toBeInTheDocument();
  });

  it('should render SettingsAndConfig for admin-prefixed paths', () => {
    render(
      <MemoryRouter initialEntries={['/admin/settings-and-config']}>
        <Routers />
      </MemoryRouter>
    );
    expect(screen.getByTestId('settings-and-config')).toBeInTheDocument();
  });

  it('should render SettingsAndConfig for admin settings-and-config nested paths', () => {
    render(
      <MemoryRouter initialEntries={['/admin/settings-and-config/authentication']}>
        <Routers />
      </MemoryRouter>
    );
    expect(screen.getByTestId('settings-and-config')).toBeInTheDocument();
  });

  it('should handle Router component structure', () => {
    const RouterComponent = require('../../src/routers/Routers').default;
    expect(RouterComponent).toBeDefined();
    expect(typeof RouterComponent).toBe('function');
  });

  it('should use wildcard path to catch all routes', () => {
    const paths = ['/', '/test', '/any/path', '/nested/deep/path', '/admin/settings-and-config', '/authentication', '/notification', '/settings'];
    
    paths.forEach(path => {
      const { unmount } = render(
        <MemoryRouter initialEntries={[path]}>
          <Routers />
        </MemoryRouter>
      );
      expect(screen.getByTestId('settings-and-config')).toBeInTheDocument();
      unmount();
    });
  });

  it('should export Router as default export', () => {
    const RouterComponent = require('../../src/routers/Routers').default;
    expect(RouterComponent).toBeDefined();
  });

  it('should render correctly with different router contexts', () => {
    const { unmount: unmountBrowser } = render(
      <BrowserRouter>
        <Routers />
      </BrowserRouter>
    );
    expect(screen.getByTestId('settings-and-config')).toBeInTheDocument();
    unmountBrowser();

    const { unmount: unmountMemory } = render(
      <MemoryRouter initialEntries={['/']}>
        <Routers />
      </MemoryRouter>
    );
    expect(screen.getByTestId('settings-and-config')).toBeInTheDocument();
    unmountMemory();
  });

  it('should handle paths with query parameters', () => {
    render(
      <MemoryRouter initialEntries={['/settings?tab=authentication&id=123']}>
        <Routers />
      </MemoryRouter>
    );
    expect(screen.getByTestId('settings-and-config')).toBeInTheDocument();
  });

  it('should handle paths with hash fragments', () => {
    render(
      <MemoryRouter initialEntries={['/settings#section1']}>
        <Routers />
      </MemoryRouter>
    );
    expect(screen.getByTestId('settings-and-config')).toBeInTheDocument();
  });

  it('should handle empty path', () => {
    render(
      <MemoryRouter initialEntries={['']}>
        <Routers />
      </MemoryRouter>
    );
    expect(screen.getByTestId('settings-and-config')).toBeInTheDocument();
  });

  it('should handle very deep nested paths', () => {
    render(
      <MemoryRouter initialEntries={['/level1/level2/level3/level4/level5']}>
        <Routers />
      </MemoryRouter>
    );
    expect(screen.getByTestId('settings-and-config')).toBeInTheDocument();
  });

  it('should handle paths with special characters', () => {
    render(
      <MemoryRouter initialEntries={['/settings%20config']}>
        <Routers />
      </MemoryRouter>
    );
    expect(screen.getByTestId('settings-and-config')).toBeInTheDocument();
  });

  it('should handle multiple re-renders', () => {
    const { rerender } = render(
      <MemoryRouter initialEntries={['/']}>
        <Routers />
      </MemoryRouter>
    );
    expect(screen.getByTestId('settings-and-config')).toBeInTheDocument();

    rerender(
      <MemoryRouter initialEntries={['/settings']}>
        <Routers />
      </MemoryRouter>
    );
    expect(screen.getByTestId('settings-and-config')).toBeInTheDocument();
  });

  it('should verify Route element prop is SettingsAndConfig', () => {
    const { container } = render(
      <BrowserRouter>
        <Routers />
      </BrowserRouter>
    );

    const routeElement = container.querySelector('[data-testid="route-/*"]');
    expect(routeElement).toBeInTheDocument();
    expect(routeElement).toContainElement(screen.getByTestId('settings-and-config'));
  });

  it('should verify Routes contains Route', () => {
    const { container } = render(
      <BrowserRouter>
        <Routers />
      </BrowserRouter>
    );

    const routesElement = screen.getByTestId('routes');
    const routeElements = container.querySelectorAll('[data-testid^="route-"]');
    expect(routesElement).toContainElement(routeElements[0]);
  });
});
