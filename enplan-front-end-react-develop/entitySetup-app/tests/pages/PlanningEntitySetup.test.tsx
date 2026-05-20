import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import PlanningEntitySetup from '../../src/pages/planningEntitySetup/PlanningEntitySetup';

// Mock the child PlanningModules to keep tests focused and deterministic
jest.mock('../../src/pages/planningEntitySetup/PlanningModules', () => ({
  __esModule: true,
  default: function MockPlanningModules() {
    return <div data-testid="planning-modules">Planning Modules</div>;
  }
}));

const renderWithRouter = (component: React.ReactElement, initialEntries = ['/entitySetup']) => {
  return render(
    <MemoryRouter initialEntries={initialEntries}>
      <Routes>
        <Route path="/entitySetup/*" element={component} />
        <Route path="/admin/entity-setup/*" element={component} />
        <Route path="/*" element={component} />
      </Routes>
    </MemoryRouter>
  );
};

describe('PlanningEntitySetup Component', () => {
  afterEach(() => {
    jest.clearAllMocks();
    // Clean sessionStorage modifications between tests
    try {
      sessionStorage.removeItem('planningHeaderHost');
    } catch (e) {
      console.error('Error cleaning up sessionStorage:', e);
      // ignore in test environment
    }
  });

  it('renders local headers and sub-tabs when host header not set', () => {
    sessionStorage.removeItem('planningHeaderHost');

    renderWithRouter(<PlanningEntitySetup />, ['/entitySetup/planning-entity-setup/123/modules']);

    expect(screen.getByText('Planning Entity Setup')).toBeInTheDocument();
    expect(screen.getByText('Modules')).toBeInTheDocument();
  });

  it('hides local headers when host header flag is true', () => {
    sessionStorage.setItem('planningHeaderHost', 'true');

    renderWithRouter(<PlanningEntitySetup />, ['/entitySetup/planning-entity-setup/123/modules']);

    expect(screen.queryByText('Planning Entity Setup')).toBeNull();
    expect(screen.queryByText('Modules')).toBeNull();
  });

  it('handles sessionStorage.getItem throwing and falls back to showing headers', () => {
    const spy = jest.spyOn(window.sessionStorage.__proto__, 'getItem').mockImplementation(() => { throw new Error('boom'); });

    renderWithRouter(<PlanningEntitySetup />, ['/entitySetup/planning-entity-setup/123/modules']);

    expect(screen.getByText('Planning Entity Setup')).toBeInTheDocument();

    spy.mockRestore();
  });

  it('calls navigate with the modules path when a sub-tab is clicked', () => {
    // Spy on useNavigate to assert it is called with the expected path
    const rr = require('react-router-dom');
    const mockNavigate = jest.fn();
    const spyNav = jest.spyOn(rr, 'useNavigate').mockReturnValue(mockNavigate);

    // Ensure headers render so the tab exists to click
    sessionStorage.removeItem('planningHeaderHost');

    renderWithRouter(<PlanningEntitySetup />, ['/entitySetup/planning-entity-setup/123/whatever']);

    const modulesTab = screen.getByText('Modules');
    fireEvent.click(modulesTab);

    expect(mockNavigate).toHaveBeenCalledWith('/entitySetup/planning-entity-setup/123/modules', { replace: true });

    spyNav.mockRestore();
  });

  it('logs a warning when clicking a sub-tab without entityId or navigate', () => {
    const spyWarn = jest.spyOn(console, 'warn').mockImplementation(() => {});

    // Render without an entityId in the path so entityId === ''
    renderWithRouter(<PlanningEntitySetup />, ['/entitySetup']);

    const modulesTab = screen.getByText('Modules');
    fireEvent.click(modulesTab);

    expect(spyWarn).toHaveBeenCalledWith('Navigate function or entityId is not available');

    spyWarn.mockRestore();
  });

  it('logs an error when navigate throws during sub-tab click', () => {
    const rr = require('react-router-dom');
    const throwingNavigate = () => { throw new Error('boom-nav'); };
    const spyNav = jest.spyOn(rr, 'useNavigate').mockReturnValue(throwingNavigate);

    const spyError = jest.spyOn(console, 'error').mockImplementation(() => {});

    // Ensure headers render and entityId exists
    sessionStorage.removeItem('planningHeaderHost');
    renderWithRouter(<PlanningEntitySetup />, ['/entitySetup/planning-entity-setup/999/modules']);

    const modulesTab = screen.getByText('Modules');
    fireEvent.click(modulesTab);

    expect(spyError.mock.calls[0][0]).toEqual('Navigation error:');

    spyError.mockRestore();
    spyNav.mockRestore();
  });

  it('redirects to modules when unknown sub-route is visited', async () => {
    // Ensure we don't have the host header so local layout appears
    sessionStorage.removeItem('planningHeaderHost');

    renderWithRouter(<PlanningEntitySetup />, ['/entitySetup/planning-entity-setup/456']);

    await waitFor(() => expect(screen.getByTestId('planning-modules')).toBeInTheDocument());
  });

  it('redirects to modules when no entityId present in the path', async () => {
    // No entityId segment should still redirect to the modules path
    sessionStorage.removeItem('planningHeaderHost');

    renderWithRouter(<PlanningEntitySetup />, ['/entitySetup/planning-entity-setup']);

    await waitFor(() => expect(screen.getByTestId('planning-modules')).toBeInTheDocument());
  });
});
