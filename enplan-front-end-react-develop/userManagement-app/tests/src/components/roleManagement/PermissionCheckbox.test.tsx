import React from 'react';
import { render, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock the CustomCheckbox module used by PermissionCheckbox
jest.mock('commonApp/CustomCheckbox', () => (props: any) => {
  const { checked, onChange, onClick, label, disabled } = props;
  return (
    <label data-testid="mock-custom-checkbox">
      <input
        data-testid="mock-input"
        type="checkbox"
        checked={checked}
        onChange={onChange}
        onClick={onClick}
        disabled={disabled}
      />
      <span>{label}</span>
    </label>
  );
});

import PermissionCheckbox from '../../../../src/components/roleManagement/PermissionCheckbox';

describe('PermissionCheckbox', () => {
  test('renders label and responds to outer button click', () => {
    const onClick = jest.fn();
    const { getByRole, getByText } = render(
      <PermissionCheckbox checked={false} label="My Permission" onClick={onClick} ariaLabel="perm-btn" />
    );

    // Ensure label renders
    expect(getByText('My Permission')).toBeInTheDocument();

    // Outer button should be present and clickable
    const button = getByRole('button');
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  test('inner checkbox click calls onClick and onChange handlers', () => {
    const onClick = jest.fn();
    const onChange = jest.fn();

    const { getByTestId } = render(
      <PermissionCheckbox checked={false} label="Inner" onClick={onClick} onChange={onChange} />
    );

    const input = getByTestId('mock-input') as HTMLInputElement;

    // Click the inner input -> will call inner onClick and bubble to outer onClick
    fireEvent.click(input);
    expect(onClick).toHaveBeenCalledTimes(2);

    // Change event should call onChange
    fireEvent.change(input, { target: { checked: true } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  test('disabled prop prevents clicks', () => {
    const onClick = jest.fn();
    const onChange = jest.fn();

    const { getByRole, getByTestId } = render(
      <PermissionCheckbox checked={false} label="Disabled" onClick={onClick} onChange={onChange} disabled />
    );

    const button = getByRole('button') as HTMLButtonElement;
    const input = getByTestId('mock-input') as HTMLInputElement;

    // Outer button should have disabled attribute
    expect(button).toBeDisabled();

    // Clicking outer button should not call handler
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();

    // Input should be disabled
    expect(input).toBeDisabled();
  });

  test('works without optional handlers', () => {
    // Should not throw if onClick/onChange not provided
    const { getByRole, getByTestId } = render(
      <PermissionCheckbox checked={true} label="NoHandlers" />
    );

    const button = getByRole('button');
    const input = getByTestId('mock-input');

    // Clicking should not throw
    expect(() => fireEvent.click(button)).not.toThrow();
    expect(() => fireEvent.click(input)).not.toThrow();
    expect(() => fireEvent.change(input, { target: { checked: false } })).not.toThrow();
  });
});
