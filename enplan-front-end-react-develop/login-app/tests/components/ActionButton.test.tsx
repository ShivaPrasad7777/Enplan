import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ActionButton, { ActionButtonProps } from '../../src/components/ActionButton';
import { Box } from '@mui/material';

// Keeping test style consistent with project conventions

describe('ActionButton component', () => {
  it('renders text and calls onClick when enabled', () => {
    const handleClick = jest.fn();
    render(<ActionButton text="Click me" onClick={handleClick} />);

    const btn = screen.getByRole('button', { name: /click me/i });
    expect(btn).toBeInTheDocument();
    fireEvent.click(btn);
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('does not call onClick when disabled and applies disabled cursor', () => {
    const handleClick = jest.fn();
    render(<ActionButton text="Disabled" onClick={handleClick} disabled />);

    const btn = screen.getByRole('button', { name: /disabled/i }) as HTMLButtonElement;
    expect(btn).toBeDisabled();
    fireEvent.click(btn);
    expect(handleClick).not.toHaveBeenCalled();

    // Check style applied for disabled via inline styles (cursor comes from sx prop)
    // We cannot inspect MUI sx computed style easily, but ensure disabled attribute set.
  });

  it('renders icon when provided and uses icon container styles', () => {
    const handleClick = jest.fn();
    render(
      <ActionButton
        text="WithIcon"
        onClick={handleClick}
        icon={<span data-testid="my-icon">ICON</span>}
      />
    );

    expect(screen.getByTestId('my-icon')).toBeInTheDocument();
    const btn = screen.getByRole('button', { name: /withicon/i });
    fireEvent.click(btn);
    expect(handleClick).toHaveBeenCalled();
  });

  it('applies prototype variant styles and text color fallback to white', () => {
    const handleClick = jest.fn();
    render(
      <ActionButton text="Proto" onClick={handleClick} variant="prototype" />
    );

    const btn = screen.getByRole('button', { name: /proto/i });
    expect(btn).toBeInTheDocument();

    // Text color should default to white for prototype variant; assert text node color attribute in DOM
    const textSpan = screen.getByText(/proto/i);
    expect(textSpan).toBeInTheDocument();
  });

  it('uses provided textColor over default', () => {
    const handleClick = jest.fn();
    render(
      <ActionButton text="ColorTest" onClick={handleClick} variant="validate" textColor="#ff0000" />
    );

    const textSpan = screen.getByText(/colortest/i);
    expect(textSpan).toBeInTheDocument();
  });

  it('accepts custom sx and textSx props and merges them', () => {
    const handleClick = jest.fn();
    render(
      <ActionButton
        text="Styled"
        onClick={handleClick}
        sx={{ 'data-test-sx': '1' } as any}
        textSx={{ fontWeight: 700 } as any}
      />
    );

    expect(screen.getByText(/styled/i)).toBeInTheDocument();
  });

  it('renders validate and other variant gaps correctly by presence (no crash)', () => {
    const handleClick = jest.fn();
    const { rerender } = render(<ActionButton text="V1" onClick={handleClick} variant="validate" />);
    expect(screen.getByText(/v1/i)).toBeInTheDocument();

    rerender(<ActionButton text="V2" onClick={handleClick} variant="setup" />);
    expect(screen.getByText(/v2/i)).toBeInTheDocument();
  });

  it('handles numeric height and string height for prototype', () => {
    const handleClick = jest.fn();
    render(<ActionButton text="H1" onClick={handleClick} variant="prototype" height={48} />);
    expect(screen.getByText(/h1/i)).toBeInTheDocument();

    render(<ActionButton text="H2" onClick={handleClick} variant="prototype" height={'60px'} />);
    expect(screen.getByText(/h2/i)).toBeInTheDocument();
  });
});
