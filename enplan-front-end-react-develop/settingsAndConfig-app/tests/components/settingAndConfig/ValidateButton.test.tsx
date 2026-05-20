import React from 'react';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

// Polyfill observers that may not exist in the JSDOM environment
class FakeResizeObserver {
  observe = jest.fn();
  disconnect = jest.fn();
}

class FakeMutationObserver {
  callback: MutationCallback;
  constructor(cb: MutationCallback) {
    this.callback = cb;
  }
  observe() {}
  disconnect() {}
}

// Ensure globals exist for the component's runtime checks
// @ts-ignore
global.ResizeObserver = global.ResizeObserver || FakeResizeObserver;
// @ts-ignore
global.MutationObserver = global.MutationObserver || FakeMutationObserver;

// Mock MUI Button and Box so we can inspect the sx prop and behavior
jest.mock('@mui/material', () => ({
  Button: (props: any) => (
    <button
      data-testid="mui-button"
      data-sx={JSON.stringify(props.sx)}
      disabled={props.disabled}
      onClick={props.onClick}
    >
      {props.children}
    </button>
  ),
  Box: (props: any) => (
    <div data-testid={props['data-testid'] || 'mui-box'} data-sx={JSON.stringify(props.sx)}>{props.children}</div>
  ),
}));

// Mock the Security icon so we can assert its props
jest.mock('@carbon/icons-react', () => ({
  Security: (props: any) => (
    <svg data-testid="carbon-security" data-size={props.size} data-style={JSON.stringify(props.style)} />
  ),
}));

import ValidateButton from '../../../src/components/settingsAndConfig/ValidateButton';

afterEach(() => {
  cleanup();
  jest.resetAllMocks();
});

describe('ValidateButton', () => {
  test('renders with default props and shows default text', () => {
    render(<ValidateButton />);

    const btn = screen.getByTestId('mui-button');
    expect(btn).toBeInTheDocument();

    // Default text should be present
    expect(screen.getByText('Validate')).toBeInTheDocument();

    // Security icon should render with correct size and style
    const icon = screen.getByTestId('carbon-security');
    expect(icon).toBeInTheDocument();
    expect(icon).toHaveAttribute('data-size', '18');
    expect(icon).toHaveAttribute('data-style', JSON.stringify({ color: '#D0F0FF' }));

    // sx prop should have been passed (stringified)
    const sx = btn.getAttribute('data-sx');
    expect(sx).not.toBeNull();
    const sxObj = JSON.parse(sx as string);
    expect(sxObj.width).toBe('92px');
  });

  test('renders custom text and calls onClick when enabled', () => {
    const onClick = jest.fn();
    render(<ValidateButton text="Check" onClick={onClick} />);

    const btn = screen.getByTestId('mui-button');
    expect(screen.getByText('Check')).toBeInTheDocument();

    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('does not call onClick when disabled and exposes disabled styling', () => {
    const onClick = jest.fn();
    render(<ValidateButton disabled onClick={onClick} text="Nope" />);

    const btn = screen.getByTestId('mui-button');
    expect(btn).toBeDisabled();
    expect(screen.getByText('Nope')).toBeInTheDocument();

    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();

    // Ensure disabled styling is still included in sx payload
    const sx = btn.getAttribute('data-sx');
    expect(sx).not.toBeNull();
    const sxObj = JSON.parse(sx as string);
    expect(sxObj['&:disabled']).toBeDefined();
  });
});
