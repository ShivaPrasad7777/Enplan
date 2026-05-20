import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import useFormFieldState from '../../src/components/form-fields/useFormFieldState';

function HookTest(props: any) {
  const { isFocused, displayValue, showPlaceholder, getInputClassName, handleFocus, handleBlur } =
    useFormFieldState(props);

  return (
    <div>
      <span data-testid="isFocused">{String(isFocused)}</span>
      <span data-testid="displayValue">{displayValue}</span>
      <span data-testid="showPlaceholder">{String(showPlaceholder)}</span>
      <span data-testid="className">{getInputClassName()}</span>
      <button data-testid="focus" onClick={handleFocus}>focus</button>
      <button data-testid="blur" onClick={handleBlur}>blur</button>
    </div>
  );
}

describe('useFormFieldState', () => {
  it('returns values for a normal filled input and toggles focus', () => {
    render(<HookTest value="hello" placeholder="ph" />);

    expect(screen.getByTestId('isFocused')).toHaveTextContent('false');
    expect(screen.getByTestId('displayValue')).toHaveTextContent('hello');
    expect(screen.getByTestId('showPlaceholder')).toHaveTextContent('false');
    expect(screen.getByTestId('className')).toHaveTextContent('form-field__input');

    fireEvent.click(screen.getByTestId('focus'));
    expect(screen.getByTestId('isFocused')).toHaveTextContent('true');
    expect(screen.getByTestId('showPlaceholder')).toHaveTextContent('false');

    fireEvent.click(screen.getByTestId('blur'));
    expect(screen.getByTestId('isFocused')).toHaveTextContent('false');
  });

  it('shows placeholder when value is empty and not disabled', () => {
    render(<HookTest value="" placeholder="Pick" />);

    expect(screen.getByTestId('displayValue')).toHaveTextContent('');
    expect(screen.getByTestId('showPlaceholder')).toHaveTextContent('true');

    fireEvent.click(screen.getByTestId('focus'));
    expect(screen.getByTestId('showPlaceholder')).toHaveTextContent('false');
  });

  it('uses placeholder as displayValue when disabled and empty', () => {
    render(<HookTest value="" placeholder="Pick" disabled />);

    expect(screen.getByTestId('displayValue')).toHaveTextContent('Pick');
    expect(screen.getByTestId('showPlaceholder')).toHaveTextContent('false');
    expect(screen.getByTestId('className')).toHaveTextContent('form-field__input form-field__input--disabled');
  });

  it('returns readonly class when readOnly is true', () => {
    render(<HookTest value="x" readOnly />);

    expect(screen.getByTestId('className')).toHaveTextContent('form-field__input form-field__input--readonly');
  });

  it('handles null and undefined values consistently', () => {
    const { rerender } = render(<HookTest value={null as any} placeholder="p" />);
    expect(screen.getByTestId('displayValue')).toHaveTextContent('');
    expect(screen.getByTestId('showPlaceholder')).toHaveTextContent('true');

    // re-render with undefined
    rerender(<HookTest value={undefined as any} placeholder="p" />);
    expect(screen.getByTestId('displayValue')).toHaveTextContent('');
    expect(screen.getByTestId('showPlaceholder')).toHaveTextContent('true');
  });
});

export {};
