import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';

// Mock FieldWithHelpIcon to a simple container that exposes the tooltipText prop
jest.mock('../../../../settingsAndConfig-app/src/components/settingsAndConfig/FieldWithHelpIcon', () => ({
  __esModule: true,
  default: ({ children, tooltipText }: any) => React.createElement('div', { 'data-testid': 'field-with-help', 'data-tooltip': tooltipText }, children),
}));

// Mock PasswordField so we can trigger string, event-like and no-op payloads
jest.mock('../../../../settingsAndConfig-app/src/components/settingsAndConfig/PasswordField', () => ({
  __esModule: true,
  default: (props: any) => (
    React.createElement('div', { 'data-testid': 'mock-password-field' },
      React.createElement('span', { 'data-testid': 'pw-label' }, props.label),
      React.createElement('button', { 'data-testid': 'pw-str', onClick: () => props.onChange('from-password-string') }, 'str'),
      React.createElement('button', { 'data-testid': 'pw-evt', onClick: () => props.onChange({ target: { value: 'from-password-event' } }) }, 'evt'),
      React.createElement('button', { 'data-testid': 'pw-none', onClick: () => props.onChange(undefined) }, 'none')
    )
  ),
}));

// Override React.lazy in this test so ConditionalField renders the provided EditableComponent
const reactModule = require('react');
reactModule.lazy = (importFn: any) => {
  return reactModule.forwardRef((props: any, ref: any) => {
    if (props && props.EditableComponent) {
      return reactModule.createElement(props.EditableComponent, props);
    }
    return reactModule.createElement('div', { 'data-testid': 'test-lazy-component', ...props }, 'Test Lazy Component');
  });
};

const CommonFormFields = require('../../../../settingsAndConfig-app/src/components/settingsAndConfig/CommonFormFields').default;

describe('CommonFormFields', () => {
  test('renders password field branch and forwards onChange for string and event-like payloads', () => {
    const onChange = jest.fn();

    const fields = [
      {
        key: 'p1',
        label: 'Password',
        value: undefined,
        onChange,
        placeholder: 'enter',
        tooltip: 'pw-tip',
        required: true,
        error: true,
        errorMessage: 'err',
        type: 'password' as const,
        allowCopyPaste: true,
        inputName: 'in',
        inputId: 'id',
      },
    ];

    render(<CommonFormFields fields={fields} />);

    // Tooltip should be passed through to FieldWithHelpIcon mock
    const wrapper = screen.getByTestId('field-with-help');
    expect(wrapper).toHaveAttribute('data-tooltip', 'pw-tip');

    // Buttons in our mocked PasswordField trigger the two onChange branches
    const btnStr = screen.getByTestId('pw-str');
    const btnEvt = screen.getByTestId('pw-evt');

    fireEvent.click(btnStr);
    expect(onChange).toHaveBeenCalledWith('from-password-string');

    fireEvent.click(btnEvt);
    expect(onChange).toHaveBeenCalledWith('from-password-event');
    const prev = onChange.mock.calls.length;
    // clicking with undefined should not call onChange because component only
    // forwards string or event.target.value
    fireEvent.click(screen.getByTestId('pw-none'));
    expect(onChange.mock.calls.length).toBe(prev);
  });

  test('uses provided TextFieldComponent and handles string and event onChange payloads', () => {
    const onChange = jest.fn();

    // Simple in-test TextFieldComponent that exposes props and two buttons to call onChange
    const MockTextField: React.FC<any> = (props: any) => (
      React.createElement('div', { 'data-testid': 'mock-text-field' },
        React.createElement('span', { 'data-testid': 'tf-label' }, props.label),
        React.createElement('span', { 'data-testid': 'tf-value' }, String(props.value)),
        React.createElement('button', { 'data-testid': 'tf-str', onClick: () => props.onChange('from-text-str') }, 'str'),
        React.createElement('button', { 'data-testid': 'tf-evt', onClick: () => props.onChange({ target: { value: 'from-text-evt' } }) }, 'evt'),
        props.placeholder ? React.createElement('span', { 'data-testid': 'tf-placeholder' }, props.placeholder) : null,
        props.errorMessage ? React.createElement('span', { 'data-testid': 'tf-error' }, props.errorMessage) : null
      )
    );

    const fields = [
      {
        key: 't1',
        label: 'Text',
        value: 'init',
        onChange,
        placeholder: 'ph',
        tooltip: undefined,
        required: false,
        error: false,
        errorMessage: 'tf-err',
        type: 'text' as const,
      },
    ];

    render(<CommonFormFields fields={fields} TextFieldComponent={MockTextField as any} />);

    // Confirm our mock component received props and placeholder/errorMessage were passed
    expect(screen.getByTestId('tf-label')).toHaveTextContent('Text');
    expect(screen.getByTestId('tf-value')).toHaveTextContent('init');
    expect(screen.getByTestId('tf-placeholder')).toHaveTextContent('ph');
    expect(screen.getByTestId('tf-error')).toHaveTextContent('tf-err');

    // Click buttons to exercise both onChange handling branches
    fireEvent.click(screen.getByTestId('tf-str'));
    expect(onChange).toHaveBeenCalledWith('from-text-str');

    fireEvent.click(screen.getByTestId('tf-evt'));
    expect(onChange).toHaveBeenCalledWith('from-text-evt');

    // There is no 'none' button for TextFieldComponent; ensure existing calls occurred
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  test('TextFieldComponent receives empty string when value is undefined', () => {
    const onChange = jest.fn();

    const MockTextField: React.FC<any> = (props: any) => (
      React.createElement('div', { 'data-testid': 'mock-text-field-empty' },
        React.createElement('span', { 'data-testid': 'tf-value-empty' }, String(props.value))
      )
    );

    const fields = [
      {
        key: 't-empty',
        label: 'TextEmpty',
        value: undefined,
        onChange,
        type: 'text' as const,
      },
    ];

    render(<CommonFormFields fields={fields} TextFieldComponent={MockTextField as any} />);

    // When value is undefined the component should pass an empty string
    expect(screen.getByTestId('tf-value-empty')).toHaveTextContent('');
  });

  test('falls back to native input when no TextFieldComponent provided and forwards input change', () => {
    const onChange = jest.fn();

    const fields = [
      {
        key: 'f1',
        label: 'Fallback',
        value: 'start',
        onChange,
        type: 'text' as const,
      },
    ];

    render(<CommonFormFields fields={fields} />);

    const input = screen.getByRole('textbox') as HTMLInputElement;
    expect(input).toBeInTheDocument();

    fireEvent.change(input, { target: { value: 'typed-value' } });
    expect(onChange).toHaveBeenCalledWith('typed-value');
  });

  test('readOnly field sets required to false', () => {
    const onChange = jest.fn();

    const MockTextField: React.FC<any> = (props: any) => (
      React.createElement('div', { 'data-testid': 'mock-readonly-field' },
        React.createElement('span', { 'data-testid': 'rf-required' }, String(props.required))
      )
    );

    const fields = [
      {
        key: 'r1',
        label: 'ReadOnly',
        value: 'read',
        onChange,
        required: true,
        readOnly: true,
        type: 'text' as const,
      },
    ];

    render(<CommonFormFields fields={fields} TextFieldComponent={MockTextField as any} />);

    // When readOnly is true, required should be forced to false (line 30)
    expect(screen.getByTestId('rf-required')).toHaveTextContent('false');
  });

  test('TextFieldComponent onChange handles event-like with undefined target.value', () => {
    const onChange = jest.fn();

    const MockTextField: React.FC<any> = (props: any) => (
      React.createElement('div', { 'data-testid': 'mock-text-null' },
        React.createElement('button', { 'data-testid': 'tf-null-target', onClick: () => props.onChange({ target: {} }) }, 'null-target')
      )
    );

    const fields = [
      {
        key: 'tn1',
        label: 'TextNull',
        value: '',
        onChange,
        type: 'text' as const,
      },
    ];

    render(<CommonFormFields fields={fields} TextFieldComponent={MockTextField as any} />);

    fireEvent.click(screen.getByTestId('tf-null-target'));
    // Should call onChange with '' when target.value is undefined (line 65)
    expect(onChange).toHaveBeenCalledWith('');
  });

  test('native input onChange handles undefined event.target.value', () => {
    const onChange = jest.fn();

    const fields = [
      {
        key: 'ni1',
        label: 'NativeInput',
        value: '',
        onChange,
        type: 'text' as const,
      },
    ];

    render(<CommonFormFields fields={fields} />);

    const input = screen.getByRole('textbox') as HTMLInputElement;
    
    // Simulate change with event where target exists but value is undefined
    Object.defineProperty(input, 'value', { writable: true, value: undefined });
    fireEvent.change(input, {});
    // Should call onChange with '' when event.target.value is undefined (line 72)
    expect(onChange).toHaveBeenCalledWith('');
  });

  test('PasswordField onChange handles value with no target property', () => {
    const onChange = jest.fn();

    const fields = [
      {
        key: 'pw-notarget',
        label: 'Password',
        value: '',
        onChange,
        type: 'password' as const,
      },
    ];

    render(<CommonFormFields fields={fields} />);

    // Our mock PasswordField has a button that triggers onChange with no target (undefined)
    // This will test the else branch at line 50: else if (v?.target)
    const btnNone = screen.getByTestId('pw-none');
    fireEvent.click(btnNone);
    
    // onChange should not be called when v has no target property
    expect(onChange).not.toHaveBeenCalled();
  });

  test('TextFieldComponent onChange handles value with no target property', () => {
    const onChange = jest.fn();

    const MockTextField: React.FC<any> = (props: any) => (
      React.createElement('div', { 'data-testid': 'mock-text-notarget' },
        React.createElement('button', { 'data-testid': 'tf-notarget', onClick: () => props.onChange(null) }, 'notarget')
      )
    );

    const fields = [
      {
        key: 'tf-notarget',
        label: 'Text',
        value: '',
        onChange,
        type: 'text' as const,
      },
    ];

    render(<CommonFormFields fields={fields} TextFieldComponent={MockTextField as any} />);

    // Click button that passes null (no target)
    fireEvent.click(screen.getByTestId('tf-notarget'));
    
    // onChange should not be called when v has no target (line 65)
    expect(onChange).not.toHaveBeenCalled();
  });
});
