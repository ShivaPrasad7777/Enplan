import React from 'react';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import '@testing-library/jest-dom';

// Keep test isolated by mocking the FieldWithHelpIcon and PasswordField used by CommonFormFields
jest.mock('../../../src/components/settingsAndConfig/FieldWithHelpIcon', () => ({
  __esModule: true,
  default: (props: any) => <div data-testid="field-with-help">{props.children}</div>,
}));

jest.mock('../../../src/components/settingsAndConfig/PasswordField', () => ({
  __esModule: true,
  // This mock renders an input and a button that triggers an event-like call
  default: (props: any) => (
    <div>
      <input
        data-testid="mock-password-input"
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
      />
      <button
        data-testid="mock-password-event"
        onClick={() => props.onChange({ target: { value: undefined } })}
      />
      <button
        data-testid="mock-password-strange"
        onClick={() => props.onChange({ some: 'value' })}
      />
    </div>
  ),
}));

import CommonFormFields from '../../../src/components/settingsAndConfig/CommonFormFields';
import StackGroupIcon from '../../../src/components/settingsAndConfig/StackGroupIcon';

afterEach(() => {
  cleanup();
  jest.resetAllMocks();
});

describe('CommonFormFields', () => {
  test('renders fallback input and calls onChange with typed value', () => {
    const onChange = jest.fn();
    const fields = [
      { key: 'f1', label: 'L', value: undefined, onChange, inputId: 'i1' },
    ];

    render(<CommonFormFields fields={fields} />);

    // The fallback renders a plain input element
    const input = screen.getByRole('textbox');
    // simulate typing
    fireEvent.change(input, { target: { value: 'hello' } });

    expect(onChange).toHaveBeenCalledWith('hello');
  });

  test('uses provided TextFieldComponent and handles string and event-like onChange', () => {
    const onChange = jest.fn();

    // Custom TextField component that exposes two ways to call onChange
    const CustomText = (props: any) => (
      <div>
        <input data-testid="custom-text-input" value={props.value} onChange={(e) => props.onChange(e.target.value)} />
        <button data-testid="custom-text-event" onClick={() => props.onChange({ target: { value: 'from-event' } })} />
      </div>
    );

    const fields = [
      { key: 'f2', label: 'L2', value: undefined, onChange, placeholder: 'p' },
    ];

    render(<CommonFormFields fields={fields} TextFieldComponent={CustomText} />);

    const input = screen.getByTestId('custom-text-input');
    fireEvent.change(input, { target: { value: 'direct' } });
    expect(onChange).toHaveBeenCalledWith('direct');

    const btn = screen.getByTestId('custom-text-event');
    fireEvent.click(btn);
    expect(onChange).toHaveBeenCalledWith('from-event');
  });

  test('renders PasswordField and handles both string and event-like change shapes', () => {
    const onChange = jest.fn();

    const fields = [
      { key: 'p1', label: 'PW', value: 'initial', onChange, type: 'password' },
    ];

    render(<CommonFormFields fields={fields} />);

    // password mock renders an input that will call onChange with a string when changed
    const pwInput = screen.getByTestId('mock-password-input') as HTMLInputElement;
    expect(pwInput.value).toBe('initial');

    fireEvent.change(pwInput, { target: { value: 'newpw' } });
    expect(onChange).toHaveBeenCalledWith('newpw');

    // The mock also provides a button that triggers an event-like object with undefined value
    const evBtn = screen.getByTestId('mock-password-event');
    fireEvent.click(evBtn);
    // event target value was undefined; component should coerce to empty string
    expect(onChange).toHaveBeenCalledWith('');
    // Now simulate an object without a target property - should not call onChange again
    const pwMock = (screen.getByTestId('mock-password-event') as HTMLButtonElement);
    // call the underlying onChange prop directly via the mock implementation
    // Our mock triggers props.onChange({ target: { value: undefined } }) on click only,
    // so to simulate a different shape, we call the PasswordField mock's onChange via render
    // Instead, re-render CommonFormFields with a PasswordField mock that will call with an empty object
  });

  test('password onChange with unexpected shape does not call f.onChange', () => {
    const onChange = jest.fn();
    const fields = [
      { key: 'px', label: 'PWX', value: 'v', onChange, type: 'password' },
    ];

    render(<CommonFormFields fields={fields} />);
    // click the mock button that sends an object without a target
    fireEvent.click(screen.getByTestId('mock-password-strange'));
    expect(onChange).not.toHaveBeenCalled();
  });

  test('password field with undefined value falls back to empty string', () => {
    const onChange = jest.fn();
    const fields = [
      { key: 'pnull', label: 'PN', value: undefined, onChange, type: 'password' },
    ];
    render(<CommonFormFields fields={fields} />);
    const pwInput = screen.getByTestId('mock-password-input') as HTMLInputElement;
    expect(pwInput.value).toBe('');
  });

  test('TextFieldComponent receives provided non-empty value', () => {
    const onChange = jest.fn();
    const CustomText = (props: any) => <input data-testid="check-val" value={props.value} readOnly />;
    const fields = [
      { key: 'tval', label: 'T', value: 'present', onChange },
    ];
    render(<CommonFormFields fields={fields} TextFieldComponent={CustomText} />);
    const el = screen.getByTestId('check-val') as HTMLInputElement;
    expect(el.value).toBe('present');
  });

  test('TextFieldComponent onChange with event-like object triggers f.onChange', () => {
    const onChange = jest.fn();
    const CustomImmediate = (props: any) => {
      React.useEffect(() => {
        props.onChange({ target: { value: 'immediate' } });
      }, []);
      return <div data-testid="ci" />;
    };

    const fields = [
      { key: 'ti', label: 'TI', value: undefined, onChange },
    ];

    render(<CommonFormFields fields={fields} TextFieldComponent={CustomImmediate} />);
    expect(onChange).toHaveBeenCalledWith('immediate');
  });

  test('TextFieldComponent onChange with unexpected shape does not call f.onChange', () => {
    const onChange = jest.fn();
    const CustomBad = (props: any) => {
      React.useEffect(() => {
        props.onChange({ foo: 'bar' });
      }, []);
      return <div />;
    };
    const fields = [ { key: 'tb', label: 'TB', value: undefined, onChange } ];
    render(<CommonFormFields fields={fields} TextFieldComponent={CustomBad} />);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe('StackGroupIcon', () => {
  test('renders img when src provided with correct attributes', () => {
    render(<StackGroupIcon src="/path/icon.png" alt="alt text" size={24} />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('src', '/path/icon.png');
    expect(img).toHaveAttribute('alt', 'alt text');
    expect(img).toHaveAttribute('width', '24');
    expect(img).toHaveAttribute('height', '24');
  });

  test('renders svg fallback when no src and applies color prop', () => {
    render(<StackGroupIcon color="#123456" size={12} />);
    const svgEl = document.querySelector('svg');
    expect(svgEl).toBeInTheDocument();
    const path = svgEl!.querySelector('path');
    expect(path).toHaveAttribute('fill', '#123456');
    expect(svgEl).toHaveAttribute('width', '12');
    expect(svgEl).toHaveAttribute('height', '12');
  });

  test('uses default props when none provided', () => {
    render(<StackGroupIcon />);
    const svgEl = document.querySelector('svg');
    expect(svgEl).toBeInTheDocument();
    const path = svgEl!.querySelector('path');
    // default color is '#667085' per component
    expect(path).toHaveAttribute('fill', '#667085');
    expect(svgEl).toHaveAttribute('width', '18');
    expect(svgEl).toHaveAttribute('height', '18');
  });
});
