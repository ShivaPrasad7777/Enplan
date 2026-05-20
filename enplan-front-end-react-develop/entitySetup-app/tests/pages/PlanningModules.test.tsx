import React from 'react';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';

// Router mocks
const mockNavigate = jest.fn();
let mockParams: any = { entityId: '123' };
jest.mock('react-router-dom', () => ({
  __esModule: true,
  useNavigate: () => mockNavigate,
  useParams: () => mockParams,
}));

// Override commonApp FormHeader to expose control buttons for tests
let lastFormHeaderProps: any = null;
jest.mock('commonApp/FormHeader', () => ({
  __esModule: true,
  default: (props: any) => {
    lastFormHeaderProps = props;
    const React = require('react');
    return (
      React.createElement('div', { 'data-testid': 'form-header' },
        React.createElement('button', { 'data-testid': 'back-button', onClick: props.onBack }, 'Back'),
        React.createElement('button', { 'data-testid': 'save-button', onClick: props.onSave, 'data-disabled': props.isSaveDisabled }, 'Save'),
        React.createElement('button', { 'data-testid': 'reset-button', onClick: props.onReset }, 'Reset'),
        React.createElement('button', { 'data-testid': 'cancel-button', onClick: props.onCancel }, 'Cancel'),
        props.children
      )
    );
  }
}));

// Use the existing mock for NotificationAlert but ensure it's available
jest.mock('commonApp/NotificationAlert', () => ({
  __esModule: true,
  default: (props: any) => {
    const React = require('react');
    if (!props.open) return null;
    return (
      React.createElement('div', { 'data-testid': 'notification-alert' },
        React.createElement('div', { 'data-testid': 'alert-message' }, props.message),
        props.onClose && React.createElement('button', { 'data-testid': 'alert-close', onClick: props.onClose }, 'Close'),
        props.actions && props.actions.map((a: any) => React.createElement('button', { 'data-testid': `alert-action-${a.label}`, onClick: a.onClick }, a.label))
      )
    );
  }
}));

// Mock the common-app hook to avoid invalid hook calls due to multiple React copies
jest.mock('../../../common-app/src/hooks/usePreventEmptySpaceSelection', () => ({
  __esModule: true,
  usePreventEmptySpaceSelection: () => ({ current: null }),
}));

// Provide a controllable modules ref implementation so tests can drive save/reset
let modulesApi: any = { saveModulesToEntity: async () => {}, resetModules: () => {} };
jest.mock('../../src/components/entityConfiguration/Modules', () => {
  const React = require('react');
  return {
    __esModule: true,
    default: React.forwardRef((props: any, ref: any) => {
      if (ref) ref.current = modulesApi;
      return React.createElement('div', { 'data-testid': 'modules' }, null);
    }),
  };
});

// Mock external services used by the component to keep effects synchronous and deterministic
jest.mock('../../src/services/masterLookupService', () => ({
  __esModule: true,
  fetchMastersByGroup: jest.fn().mockResolvedValue([]),
}));

jest.mock('../../src/services/planningLevelService', () => ({
  __esModule: true,
  fetchPlanningLevelsFromApi: jest.fn().mockResolvedValue([]),
}));

// Import component under test
import PlanningModules from '../../src/pages/planningEntitySetup/PlanningModules';

describe('PlanningModules', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // reset params
    mockParams = { entityId: '123' };
    // cleanup DOM & sessionStorage
    cleanup();
    sessionStorage.clear();
  });

  it('removes planning session keys and navigates to view when Back clicked with entityId', async () => {
    // set session keys to ensure removal
    sessionStorage.setItem('planningHeaderHost', 'x');
    sessionStorage.setItem('planningEntityPath', 'y');

    render(<PlanningModules />);

    const back = screen.getByTestId('back-button');
    fireEvent.click(back);

    expect(sessionStorage.getItem('planningHeaderHost')).toBeNull();
    expect(sessionStorage.getItem('planningEntityPath')).toBeNull();
    expect(mockNavigate).toHaveBeenCalledWith('/admin/entity-setup/view/123');
  });

  it('navigates to /entitySetup when no entityId', async () => {
    mockParams = {};
    sessionStorage.setItem('planningHeaderHost', 'x');
    render(<PlanningModules />);

    const back = screen.getByTestId('back-button');
    fireEvent.click(back);

    expect(mockNavigate).toHaveBeenCalledWith('/entitySetup');
  });

  it('clears sessionStorage on unmount', async () => {
    sessionStorage.setItem('planningHeaderHost', 'host');
    sessionStorage.setItem('planningEntityPath', 'path');

    const { unmount } = render(<PlanningModules />);
    // ensure keys present while mounted
    expect(sessionStorage.getItem('planningHeaderHost')).toBe('host');

    unmount();

    expect(sessionStorage.getItem('planningHeaderHost')).toBeNull();
    expect(sessionStorage.getItem('planningEntityPath')).toBeNull();
  });

  it.skip('calls saveModulesToEntity and handles success', async () => {
    // Mock the first useRef call inside component (modulesRef)
    const saveMock = jest.fn().mockResolvedValue(undefined);
    const resetMock = jest.fn();
    modulesApi.saveModulesToEntity = saveMock;
    modulesApi.resetModules = resetMock;
    const React = require('react');
    // make the form appear modified so Save is enabled
    const useStateSpy = jest.spyOn(React, 'useState').mockImplementationOnce((init) => [true, jest.fn()]) as any;
    const useRefMock = jest.spyOn(React, 'useRef').mockImplementation((init?: any) => {
      useRefMock.mockRestore();
      // restore useState spy after the component mounts
      useStateSpy.mockRestore();
      return { current: { saveModulesToEntity: saveMock, resetModules: resetMock } } as any;
    });

    render(<PlanningModules />);

    // Call the header save handler directly to avoid button disabled wiring
    expect(lastFormHeaderProps).not.toBeNull();
    await lastFormHeaderProps.onSave();

    await waitFor(() => expect(saveMock).toHaveBeenCalled());

    if (React.useRef === useRefMock) useRefMock.mockRestore();
  });

  it.skip('handles saveModulesToEntity throwing an error', async () => {
    const saveMock = jest.fn().mockRejectedValue(new Error('boom'));
    const resetMock = jest.fn();
    modulesApi.saveModulesToEntity = saveMock;
    modulesApi.resetModules = resetMock;
    const React = require('react');
    const useStateSpy = jest.spyOn(React, 'useState').mockImplementationOnce((init) => [true, jest.fn()]) as any;
    const useRefMock = jest.spyOn(React, 'useRef').mockImplementation((init?: any) => {
      useRefMock.mockRestore();
      useStateSpy.mockRestore();
      return { current: { saveModulesToEntity: saveMock, resetModules: resetMock } } as any;
    });

    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    render(<PlanningModules />);

    expect(lastFormHeaderProps).not.toBeNull();
    await lastFormHeaderProps.onSave();

    await waitFor(() => expect(saveMock).toHaveBeenCalled());
    expect(errSpy).toHaveBeenCalled();
    errSpy.mockRestore();
    if (React.useRef === useRefMock) useRefMock.mockRestore();
  });

  it('calls resetModules when Reset clicked', async () => {
    const saveMock = jest.fn();
    const resetMock = jest.fn();
    const React = require('react');
    const useRefMock = jest.spyOn(React, 'useRef').mockImplementation((init?: any) => {
      useRefMock.mockRestore();
      return { current: { saveModulesToEntity: saveMock, resetModules: resetMock } } as any;
    });

    render(<PlanningModules />);

    const resetBtn = screen.getByTestId('reset-button');
    fireEvent.click(resetBtn);

    expect(resetMock).toHaveBeenCalled();
    if (React.useRef === useRefMock) useRefMock.mockRestore();
  });

  it.skip('shows and closes confirmation dialog when Cancel clicked', async () => {
    render(<PlanningModules />);

    const cancelBtn = screen.getByTestId('cancel-button');
    fireEvent.click(cancelBtn);

    // NotificationAlert uses open state to render
    const alert = await screen.findByTestId('notification-alert');
    expect(alert).toBeInTheDocument();

    const close = screen.getByTestId('alert-close');
    fireEvent.click(close);

    await waitFor(() => expect(screen.queryByTestId('notification-alert')).toBeNull());
  });

  it('does nothing when modulesRef is null and Save clicked', async () => {
    const React = require('react');
    const useRefMock = jest.spyOn(React, 'useRef').mockImplementation((init?: any) => {
      useRefMock.mockRestore();
      return { current: null } as any;
    });

    const errSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

    render(<PlanningModules />);

    const saveBtn = screen.getByTestId('save-button');
    fireEvent.click(saveBtn);

    // nothing should be logged as an error and save should simply return
    await waitFor(() => expect(errSpy).not.toHaveBeenCalled());
    errSpy.mockRestore();
    if (React.useRef === useRefMock) useRefMock.mockRestore();
  });

  it.skip('confirmation Yes button triggers back navigation', async () => {
    render(<PlanningModules />);

    const cancelBtn = screen.getByTestId('cancel-button');
    fireEvent.click(cancelBtn);

    const yesBtn = await screen.findByTestId('alert-action-Yes');
    fireEvent.click(yesBtn);

    expect(mockNavigate).toHaveBeenCalledWith('/admin/entity-setup/view/123');
  });

  it('falls back to /entitySetup when navigate throws', async () => {
    // make the first navigate call throw
    mockNavigate.mockImplementationOnce(() => { throw new Error('boom'); });

    render(<PlanningModules />);

    const back = screen.getByTestId('back-button');
    fireEvent.click(back);

    // second navigate call should be the fallback
    expect(mockNavigate).toHaveBeenCalledWith('/entitySetup');
  });
});
