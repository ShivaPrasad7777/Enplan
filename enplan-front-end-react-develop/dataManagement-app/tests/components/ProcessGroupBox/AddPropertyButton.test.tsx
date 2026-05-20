import React from 'react';
import { render, fireEvent } from '@testing-library/react';

// Use virtual mocks so Jest doesn't attempt to resolve mapped module paths.
jest.doMock('commonApp/ActionButton', () => ({
  __esModule: true,
  default: (props: any) => {
    return (
      <button
        data-testid="action-button"
        aria-label={props['aria-label']}
        data-sx={JSON.stringify(props.sx)}
        onClick={props.onClick}
      >
        {props.icon}
        {props.children}
      </button>
    );
  },
}), { virtual: true });

jest.doMock('commonApp/CustomTooltip', () => ({
  __esModule: true,
  default: ({ children, title }: any) => (
    <div data-testid="tooltip" data-title={title}>{children}</div>
  ),
}), { virtual: true });

jest.doMock('@carbon/icons-react', () => ({
  Add: ({ size }: any) => <svg data-testid="icon" data-size={size} />,
}), { virtual: true });

import { AddPropertyButton } from 'src/components/ProcessGroupBox/AddPropertyButton';

describe('AddPropertyButton', () => {
  it('renders and calls onClick; uses default marginLeft', () => {
    const onClick = jest.fn();
    const { getByTestId } = render(<AddPropertyButton onClick={onClick} />);

    const tooltip = getByTestId('tooltip');
    expect(tooltip).toBeTruthy();

    const btn = getByTestId('action-button');
    expect(btn).toBeTruthy();
    // check default marginLeft present in sx
    const sx = JSON.parse(btn.getAttribute('data-sx') || '{}');
    expect(sx.marginLeft).toBe('180px');

    // click forwards to provided onClick
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('accepts a custom marginLeft and forwards aria-label and icon', () => {
    const onClick = jest.fn();
    const { getByTestId } = render(<AddPropertyButton onClick={onClick} marginLeft="10px" />);

    const btn = getByTestId('action-button');
    const sx = JSON.parse(btn.getAttribute('data-sx') || '{}');
    expect(sx.marginLeft).toBe('10px');

    // aria-label is forwarded to the mock button
    expect(btn).toHaveAttribute('aria-label', 'Add Property');

    // icon is rendered inside the button
    expect(getByTestId('icon')).toBeTruthy();

    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalled();
  });
});
