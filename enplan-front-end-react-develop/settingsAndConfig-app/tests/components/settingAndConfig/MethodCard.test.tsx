import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ToggleCard } from '../../../src/components/settingsAndConfig/ProviderCard';

// Silence React unknown-prop warnings (they come from lazy mock spreading props)
const originalConsoleError = console.error;
beforeAll(() => {
  console.error = (...args: any[]) => {
    if (typeof args[0] === 'string' && args[0].includes('does not recognize the')) {
      return;
    }
    originalConsoleError(...args);
  };
});
afterAll(() => {
  console.error = originalConsoleError;
});

// Mock MUI components used inside ToggleCard so tests are deterministic
jest.mock('@mui/material', () => {
  const actual = jest.requireActual('@mui/material');
  return {
    __esModule: true,
    ...actual,
    Box: ({ children, ...rest }: any) => React.createElement('div', { 'data-testid': 'box', ...rest }, children),
    Paper: ({ children, ...rest }: any) => React.createElement('div', { 'data-testid': 'paper', ...rest }, children),
    Typography: ({ children, ...rest }: any) => React.createElement('div', { ...rest }, children),
    Button: ({ children, onClick, disabled }: any) => React.createElement('button', { onClick, disabled }, children),
  };
});

// Provide a module mock for the federated ToggleSwitch so clicks call the correct prop
jest.mock('commonApp/ToggleSwitch', () => {
  return React.forwardRef((props: any, ref) => {
    const { isOn, handleToggle } = props || {};
    return React.createElement('button', { 'data-testid': 'toggle-switch', 'data-is-on': String(!!isOn), onClick: handleToggle, ref }, 'Toggle');
  });
});

import { MethodCard } from '../../../src/components/settingsAndConfig/ProviderCard';

describe('MethodCard', () => {
  test('renders title and description, shows Edit when enabled, and calls handlers with correct args', () => {
    const onToggle = jest.fn();
    const onEdit = jest.fn();

    const method = {
      id: 'method-1',
      method_name: 'Test Method',
      description: 'A description here',
      is_active: true,
      is_enable: true,
    } as any;

    render(<MethodCard method={method} onToggle={onToggle} onEdit={onEdit} />);

    // Title and description render
    expect(screen.getByText('Test Method')).toBeInTheDocument();
    expect(screen.getByText('A description here')).toBeInTheDocument();

    // Call MethodCard as a function to get the returned ToggleCard element
    const el: any = (MethodCard as any)({ method, onToggle, onEdit });
    // Calling the provided onToggle should invoke the passed in handler
    el.props.onToggle();
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(onToggle).toHaveBeenCalledWith('method-1', false);

    // Calling the child's onEdit should invoke MethodCard's handleEdit
    el.props.onEdit();
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledWith('method-1');

    // Edit button should be visible when enabled and call onEdit with method id (DOM integrated)
    const edit = screen.getByText('Edit');
    expect(edit).toBeInTheDocument();
    fireEvent.click(edit);
    expect(onEdit).toHaveBeenCalledTimes(2);
    expect(onEdit).toHaveBeenLastCalledWith('method-1');
  });

  test('hides Edit when disabled and toggles to enabled', () => {
    const onToggle = jest.fn();
    const onEdit = jest.fn();

    const method = {
      id: 'method-2',
      method_name: 'Disabled Method',
      // no description provided
      is_active: false,
      is_enable: false,
    } as any;

    render(<MethodCard method={method} onToggle={onToggle} onEdit={onEdit} />);

    // Title renders
    expect(screen.getByText('Disabled Method')).toBeInTheDocument();

    // Description is absent
    expect(screen.queryByText(/A description here/)).toBeNull();

    // Call MethodCard as a function to get the returned ToggleCard element for disabled
    const el2: any = (MethodCard as any)({ method, onToggle, onEdit });
    el2.props.onToggle();
    expect(onToggle).toHaveBeenCalledTimes(1);
    expect(onToggle).toHaveBeenCalledWith('method-2', true);

    // Edit button should not be rendered when is_enable is false in DOM
    expect(screen.queryByText('Edit')).toBeNull();
  });
});
