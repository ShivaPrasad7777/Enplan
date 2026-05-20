import React from 'react';
import { render, fireEvent, cleanup } from '@testing-library/react';

// Capture props passed into mocked components
const capturedActionProps: any = {};
const capturedTooltipProps: any = {};

jest.mock('commonApp/ActionButton', () => (props: any) => {
  // capture props for assertions
  Object.assign(capturedActionProps, props);
  // render a simple element that conditionally calls onClick
  return (
    <button
      data-testid="mock-action-button"
      onClick={(e) => {
        if (!props.disabled && typeof props.onClick === 'function') {
          props.onClick(e);
        }
      }}
    >
      {props.icon ? 'icon' : 'noicon'}
    </button>
  );
});

jest.mock('commonApp/CustomTooltip', () => (props: any) => {
  Object.assign(capturedTooltipProps, props);
  return <div data-testid="mock-tooltip">{props.children}</div>;
});

import { VerificationButton } from '../../../src/components/ProcessGroupBox/VerificationButton';

afterEach(() => {
  cleanup();
  jest.restoreAllMocks();
  // clear captured props
  for (const k of Object.keys(capturedActionProps)) delete capturedActionProps[k];
  for (const k of Object.keys(capturedTooltipProps)) delete capturedTooltipProps[k];
});

describe('VerificationButton', () => {
  test('renders tooltip with correct props and enabled styles, invokes onClick', () => {
    const onClick = jest.fn();
    const { getByTestId } = render(
      <VerificationButton onClick={onClick} disabled={false} className="test-class" />,
    );

    // Tooltip should be used and carry title/placement
    expect(capturedTooltipProps.title).toBe('Perform Validation');
    expect(capturedTooltipProps.placement).toBe('top');

    // ActionButton should have been provided and icon prop present
    expect(capturedActionProps.icon).toBeDefined();

    // sx should reflect enabled background color
    expect(capturedActionProps.sx).toBeDefined();
    expect(capturedActionProps.sx.backgroundColor).toBe('#1976d2');

    // Clicking the rendered mock button should call onClick when not disabled
    const btn = getByTestId('mock-action-button');
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('applies disabled styles and prevents click when disabled', () => {
    const onClick = jest.fn();
    const { getByTestId } = render(<VerificationButton onClick={onClick} disabled={true} />);

    // sx should reflect disabled background color
    expect(capturedActionProps.sx.backgroundColor).toBe('#9e9e9e');

    // Clicking should not call onClick because mock ActionButton respects disabled
    const btn = getByTestId('mock-action-button');
    fireEvent.click(btn);
    expect(onClick).not.toHaveBeenCalled();
  });

  test('works when className is not provided', () => {
    const onClick = jest.fn();
    render(<VerificationButton onClick={onClick} />);
    // Should still have an icon and sx defined
    expect(capturedActionProps.icon).toBeDefined();
    expect(capturedActionProps.sx).toBeDefined();
  });
});
