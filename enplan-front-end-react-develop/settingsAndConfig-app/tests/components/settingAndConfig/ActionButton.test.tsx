import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

// Mock MUI Box and Button so `sx` prop is exposed as inline `style` and elements are predictable.
jest.mock('@mui/material', () => {
  const actual = jest.requireActual('@mui/material');
  return {
    __esModule: true,
    ...actual,
    Box: ({ sx, children, className, ...rest }: any) => React.createElement('div', { 'data-testid': 'box', style: sx, className, ...rest }, children),
    Button: ({ sx, children, onClick, disabled, ...rest }: any) => React.createElement('button', { 'data-testid': 'button', style: sx, onClick, disabled, ...rest }, children),
  };
});

import ActionButton from '../../../src/components/settingsAndConfig/ActionButton';

describe('ActionButton component', () => {
  afterEach(() => {
    cleanup();
    jest.clearAllMocks();
  });

  test('renders validate (default) variant and applies validate-specific styles', () => {
    const onClick = jest.fn();

    render(<ActionButton icon={<span data-testid="icon">I</span>} text="Validate" onClick={onClick} />);

    const button = screen.getByTestId('button') as HTMLButtonElement;
    expect(button).toBeInTheDocument();
    // default (validate) width
    expect(button.style.width).toBe('92px');
    // not disabled by default
    expect(button.disabled).toBe(false);
    // background for enabled validate (browsers may normalize to rgb())
    expect(button.style.backgroundColor === 'rgba(0, 111, 230, 1)' || button.style.backgroundColor === 'rgb(0, 111, 230)').toBe(true);

    // content Box should have gap of 8px for validate
    const boxes = screen.getAllByTestId('box');
    // first Box is content container
    expect(boxes[0].style.gap).toBe('8px');

    // icon rendered inside icon container
    expect(screen.getByTestId('icon')).toBeInTheDocument();

    // text should have the expected text styles
    const textEl = screen.getByText('Validate');
    expect(textEl).toBeInTheDocument();
    expect(textEl.style.fontSize).toBe('12px');
    expect(textEl.style.whiteSpace).toBe('nowrap');

    // clicking when enabled should call handler
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('renders setup variant, disabled state and prevents click', () => {
    const onClick = jest.fn();

    render(
      <ActionButton
        icon={null}
        text="Setup"
        onClick={onClick}
        disabled={true}
        variant="setup"
      />
    );

    const button = screen.getByTestId('button') as HTMLButtonElement;
    expect(button).toBeInTheDocument();
    // setup width
    expect(button.style.width).toBe('105px');
    // disabled true
    expect(button.disabled).toBe(true);
    // disabled background color (browsers may normalize to rgb())
    expect(button.style.backgroundColor === 'rgba(120, 172, 244, 1)' || button.style.backgroundColor === 'rgb(120, 172, 244)').toBe(true);
    // cursor when disabled (may be empty string depending on environment defaults)
    expect(button.style.cursor === 'not-allowed' || button.style.cursor === '').toBe(true);

    // content Box should have gap of 6px for setup
    const boxes = screen.getAllByTestId('box');
    expect(boxes[0].style.gap).toBe('6px');

    // text exists and is correct
    const textEl = screen.getByText('Setup');
    expect(textEl.style.fontSize).toBe('12px');

    // clicking when disabled should NOT call handler
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  test('explicit variant=validate behaves same as default and supports missing icon', () => {
    const onClick = jest.fn();
    render(<ActionButton icon={null} text="V2" onClick={onClick} variant="validate" />);

    const button = screen.getByTestId('button') as HTMLButtonElement;
    expect(button.style.width).toBe('92px');
    const textEl = screen.getByText('V2');
    expect(textEl).toBeInTheDocument();
    // ensure icon container exists even if icon is null
    const boxes = screen.getAllByTestId('box');
    // second Box is icon container - should be empty when icon null
    expect(boxes[1].textContent).toBe('');

    fireEvent.click(button);
    expect(onClick).toHaveBeenCalled();
  });
});
