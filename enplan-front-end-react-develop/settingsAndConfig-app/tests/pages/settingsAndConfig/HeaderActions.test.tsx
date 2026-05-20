import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mocks for MUI primitives used by HeaderActions
jest.mock('@mui/material', () => {
  const actual = jest.requireActual('@mui/material');
  return {
    __esModule: true,
    ...actual,
    Box: ({ children, ...rest }: any) => React.createElement('div', { 'data-testid': 'box', ...rest }, children),
    Button: ({ children, onClick, ...rest }: any) => React.createElement('button', { onClick, ...rest }, children),
  };
});

// Mock the Close icon so it renders a simple element we can query
jest.mock('@carbon/icons-react', () => ({
  Close: ({ size }: any) => React.createElement('span', { 'data-testid': 'close-icon', 'data-size': size }, 'X'),
}));

// Mock commonApp components used by HeaderActions
jest.mock('commonApp/ListToolbar', () => (props: any) => {
  // Render a container with a button inside to emulate disabled search/add buttons
  return React.createElement('div', { 'data-testid': 'list-toolbar' }, React.createElement('button', { 'data-testid': 'lt-btn', disabled: true }, 'LT'));
});

jest.mock('commonApp/CustomTooltip', () => (props: any) => React.createElement('div', { 'data-testid': 'tooltip', title: props.title }, props.children));

import HeaderActions, { VerticalDivider } from '../../../../settingsAndConfig-app/src/pages/settingsAndConfig/shared/HeaderActions';

describe('HeaderActions', () => {
  test('renders ListToolbar, setup button and close tooltip, and handles onSetup/onClose', () => {
    const onSetup = jest.fn();
    const onClose = jest.fn();

    render(<HeaderActions onSetup={onSetup} setupText="Set Up" onClose={onClose} setupIcon={<span data-testid="icon">I</span>} />);

    // ListToolbar mock should be rendered
    expect(screen.getByTestId('list-toolbar')).toBeInTheDocument();

    // Setup button renders text and icon
    const btn = screen.getByRole('button', { name: /Set Up/i });
    expect(btn).toBeInTheDocument();
    expect(screen.getByTestId('icon')).toBeInTheDocument();

    // Click setup triggers onSetup
    fireEvent.click(btn);
    expect(onSetup).toHaveBeenCalledTimes(1);

    // Close icon wrapped in CustomTooltip should render and clicking triggers onClose
    const close = screen.getByTestId('close-icon');
    expect(close).toBeInTheDocument();
    fireEvent.click(close.parentElement!);
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test('renders VerticalDivider styling as a simple box', () => {
    const { container } = render(<VerticalDivider />);
    // VerticalDivider renders a box (our Box mock -> div)
    const div = container.querySelector('div');
    expect(div).toBeInTheDocument();
  });

  test('setup button without icon still renders and triggers handler', () => {
    const onSetup = jest.fn();
    const onClose = jest.fn();

    render(<HeaderActions onSetup={onSetup} setupText="NoIcon" onClose={onClose} />);

    const btn = screen.getByRole('button', { name: /NoIcon/i });
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    expect(onSetup).toHaveBeenCalled();
  });
});
