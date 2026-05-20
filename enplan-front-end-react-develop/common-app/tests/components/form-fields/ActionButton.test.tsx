import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import ActionButton from '../../../src/components/form-fields/ActionButton';

// Ensure requestAnimationFrame exists in the test environment
if (typeof (global as any).requestAnimationFrame === 'undefined') {
  (global as any).requestAnimationFrame = (cb: FrameRequestCallback) => {
    return setTimeout(() => cb(Date.now()), 0) as any;
  };
  (global as any).cancelAnimationFrame = (id: any) => clearTimeout(id);
}

describe('ActionButton', () => {
  it('renders icon and text and calls onClick when enabled', () => {
    const onClick = jest.fn();

    render(
      <ActionButton
        icon={<svg data-testid="icon" />}
        text="Save"
        onClick={onClick}
      />,
    );

    const btn = screen.getByRole('button');
    expect(screen.getByTestId('icon')).toBeInTheDocument();
    expect(screen.getByText('Save')).toBeInTheDocument();

    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('respects disabled prop and does not call onClick', () => {
    const onClick = jest.fn();

    render(
      <ActionButton
        text="Save"
        onClick={onClick}
        disabled={true}
      />,
    );

    const btn = screen.getByRole('button');
    expect(btn).toBeDisabled();

    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('applies textColor, textSx and contentSx overrides', () => {
    const onClick = jest.fn();

    render(
      <ActionButton
        icon={<span data-testid="icon2" />}
        text="Ok"
        onClick={onClick}
        textColor="#123456"
        textSx={{ fontSize: '18px' }}
        contentSx={{ gap: '12px' }}
      />,
    );

    const textEl = screen.getByText('Ok');
    expect(textEl).toHaveStyle({ color: '#123456', fontSize: '18px' });

    const content = textEl.parentElement as HTMLElement | null;
    expect(content).toBeTruthy();
    if (content) {
      expect(content).toHaveStyle({ gap: '12px' });
    }
  });

  it('accepts a numeric/string height prop and renders without error', () => {
    const onClick = jest.fn();

    render(
      <ActionButton
        text="H"
        onClick={onClick}
        height="40px"
      />,
    );

    const btn = screen.getByRole('button');
    expect(btn).toBeInTheDocument();
  });

  it('renders icon container with enabled color when not disabled', () => {
    const onClick = jest.fn();

    render(
      <ActionButton
        icon={<svg data-testid="icon-enabled" />}
        text="Yes"
        onClick={onClick}
        disabled={false}
      />,
    );

    const icon = screen.getByTestId('icon-enabled');
    const iconContainer = icon.parentElement as HTMLElement | null;
    expect(iconContainer).toBeTruthy();
    if (iconContainer) {
      expect(iconContainer).toHaveStyle({ color: '#5f6368' });
    }
  });

  it('renders icon container with disabled color when disabled', () => {
    const onClick = jest.fn();

    render(
      <ActionButton
        icon={<svg data-testid="icon-disabled" />}
        text="No"
        onClick={onClick}
        disabled={true}
      />,
    );

    const icon = screen.getByTestId('icon-disabled');
    const iconContainer = icon.parentElement as HTMLElement | null;
    expect(iconContainer).toBeTruthy();
    if (iconContainer) {
      expect(iconContainer).toHaveStyle({ color: '#bdbdbd' });
    }
  });
});
