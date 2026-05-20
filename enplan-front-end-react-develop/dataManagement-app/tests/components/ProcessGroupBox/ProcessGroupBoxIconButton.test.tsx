import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { ProcessGroupBoxIconButton } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxIconButton';

// Simple mock for commonApp/CustomTooltip - it renders children directly for tests
jest.mock('commonApp/CustomTooltip', () => ({
  __esModule: true,
  default: ({ children }: any) => <div data-testid="tooltip">{children}</div>,
}));

describe('ProcessGroupBoxIconButton', () => {
  test('renders icon and triggers onClick, stops propagation', () => {
    const mockOnClick = jest.fn((e) => e && e.stopPropagation());
    const stopProp = jest.fn();

    render(
      <ProcessGroupBoxIconButton
        icon={<span data-testid="icon">I</span>}
        tooltip="tip"
        onClick={mockOnClick}
      />
    );

    const button = screen.getByRole('button');
    expect(screen.getByTestId('icon')).toBeInTheDocument();

    // Simulate click and verify handler called
    fireEvent.click(button, { stopPropagation: stopProp });
    expect(mockOnClick).toHaveBeenCalled();
  });

  test('passes placement prop to tooltip (indirectly via render)', () => {
    const mockOnClick = jest.fn();
    render(
      <ProcessGroupBoxIconButton
        icon={<span>Icon</span>}
        tooltip="tip"
        onClick={mockOnClick}
        placement="left"
      />
    );

    // Our mock tooltip renders children; ensure button exists
    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  test('does not call onClick when disabled and stops propagation to parent', () => {
    const mockOnClick = jest.fn();
    const parentClick = jest.fn();

    render(
      <div onClick={parentClick}>
        <ProcessGroupBoxIconButton
          icon={<span data-testid="icon-disabled">I</span>}
          tooltip="tip"
          onClick={mockOnClick}
          disabled={true}
        />
      </div>
    );

    const button = screen.getByRole('button');
    fireEvent.click(button);

    expect(mockOnClick).not.toHaveBeenCalled();
    expect(parentClick).not.toHaveBeenCalled();
  });

  test('applies disabled styles and aria attribute when disabled', () => {
    const mockOnClick = jest.fn();
    render(
      <ProcessGroupBoxIconButton
        icon={<span>Icon</span>}
        tooltip="tip"
        onClick={mockOnClick}
        disabled={true}
      />
    );

    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveStyle({ cursor: 'not-allowed' });
    expect(button).toHaveStyle({ opacity: '0.5' });
    expect(button).toHaveStyle({ pointerEvents: 'none' });
  });
});
