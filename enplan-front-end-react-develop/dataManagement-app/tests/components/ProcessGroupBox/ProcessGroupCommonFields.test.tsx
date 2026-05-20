import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ProcessGroupCommonFields from '../../../src/components/ProcessGroupBox/ProcessGroupCommonFields';

// Mock common-app components
jest.mock('commonApp/CustomCheckbox', () => ({
  __esModule: true,
  default: ({ checked, onChange }: any) => (
    <input
      type="checkbox"
      checked={checked}
      onChange={(e) => onChange(e)}
      data-testid="custom-checkbox"
    />
  ),
}));

jest.mock('commonApp/CustomTooltip', () => ({
  __esModule: true,
  default: ({ children, title }: any) => (
    <div data-testid="custom-tooltip" title={title}>
      {children}
    </div>
  ),
}));

jest.mock('commonApp/ActionButton', () => ({
  __esModule: true,
  default: ({ icon, onClick, disabled }: any) => (
    <button onClick={onClick} disabled={disabled} data-testid="action-button">
      {icon}
    </button>
  ),
}));

jest.mock('commonApp/TextField', () => ({
  __esModule: true,
  default: ({ id, value, onChange, placeholder, readOnly }: any) => (
    <input
      id={id}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      readOnly={readOnly}
      data-testid={id}
    />
  ),
}));

jest.mock('commonApp/IconWithTooltip', () => ({
  __esModule: true,
  default: ({ title, icon }: any) => (
    <div data-testid="icon-with-tooltip" title={title}>
      {icon}
    </div>
  ),
}));

// Mock local components
jest.mock('../../../src/components/ProcessGroupBox/FormFieldLabel', () => ({
  __esModule: true,
  default: ({ children, htmlFor }: any) => (
    <label htmlFor={htmlFor} data-testid={`label-${htmlFor}`}>
      {children}
    </label>
  ),
}));

jest.mock('../../../src/components/ProcessGroupBox/FormFieldWithTooltip', () => ({
  __esModule: true,
  default: ({ children, htmlFor, label, tooltipTitle }: any) => (
    <div data-testid={`form-field-with-tooltip-${htmlFor}`}>
      <label htmlFor={htmlFor} data-testid={`tooltip-label-${htmlFor}`}>
        {label}
      </label>
      <span data-testid="tooltip-info" title={tooltipTitle} />
      {children}
    </div>
  ),
}));

jest.mock('../../../src/components/ProcessGroupBox/StandardTextField', () => ({
  __esModule: true,
  default: ({ id, value, onChange, placeholder, required }: any) => (
    <input
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      required={required}
      data-testid={id}
    />
  ),
}));

jest.mock('../../../src/components/ProcessGroupBox/StandardSelectField', () => ({
  __esModule: true,
  default: ({ id, value, onChange, options, placeholder, required }: any) => (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      data-testid={id}
      required={required}
    >
      <option value="">{placeholder}</option>
      {options.map((opt: string) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  ),
}));

describe('ProcessGroupCommonFields', () => {
  const defaultProps = {
    parameterContext: 'Test Context',
    applyRecursively: false,
    onApplyRecursivelyChange: jest.fn(),
    executionEngine: 'Standard',
    onExecutionEngineChange: jest.fn(),
    flowFileConcurrency: 'Unbounded',
    onFlowFileConcurrencyChange: jest.fn(),
    defaultFlowFileExpiration: '0 Sec',
    onDefaultFlowFileExpirationChange: jest.fn(),
    defaultBackPressureObjectThreshold: '10000',
    onDefaultBackPressureObjectThresholdChange: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render all form fields with correct labels', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    expect(screen.getByTestId('label-parameter-context')).toHaveTextContent('Parameter Context');
    expect(screen.getByTestId('label-execution-engine')).toHaveTextContent('Execution Engine');
    expect(screen.getByTestId('label-flowfile-concurrency')).toHaveTextContent('Process Group FlowFile Concurrency');
    expect(screen.getByTestId('form-field-with-tooltip-default-flowfile-expiration')).toBeInTheDocument();
    expect(screen.getByTestId('form-field-with-tooltip-default-back-pressure-threshold')).toBeInTheDocument();
  });

  it('should display parameter context as read-only', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    const parameterContextInput = screen.getByTestId('parameter-context') as HTMLInputElement;
    expect(parameterContextInput).toHaveValue('Test Context');
    expect(parameterContextInput).toHaveAttribute('readOnly');
  });

  it('should render disabled Add button for parameter context', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    const addButton = screen.getByTestId('action-button');
    expect(addButton).toBeDisabled();
  });

  it('should render Apply Recursively checkbox with correct state', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    const checkbox = screen.getByTestId('custom-checkbox') as HTMLInputElement;
    expect(checkbox).not.toBeChecked();
    expect(screen.getByText('Apply Recursively')).toBeInTheDocument();
  });

  it('should call onApplyRecursivelyChange when checkbox is toggled', () => {
    const onApplyRecursivelyChange = jest.fn();
    render(<ProcessGroupCommonFields {...defaultProps} onApplyRecursivelyChange={onApplyRecursivelyChange} />);

    const checkbox = screen.getByTestId('custom-checkbox');
    
    // Simulate the checkbox change event
    fireEvent.click(checkbox);

    expect(onApplyRecursivelyChange).toHaveBeenCalled();
  });

  it('should render Apply Recursively checkbox as checked when prop is true', () => {
    render(<ProcessGroupCommonFields {...defaultProps} applyRecursively={true} />);

    const checkbox = screen.getByTestId('custom-checkbox') as HTMLInputElement;
    expect(checkbox).toBeChecked();
  });

  it('should render IconWithTooltip for Apply Recursively with correct tooltip', async () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    await waitFor(() => {
      const tooltip = screen.getByTestId('icon-with-tooltip');
      expect(tooltip).toBeInTheDocument();
      expect(tooltip).toHaveAttribute('title', expect.stringContaining('When checked Parameter Context will be applied'));
    });
  });

  it('should render execution engine select with correct value', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    const select = screen.getByTestId('execution-engine') as HTMLSelectElement;
    expect(select).toHaveValue('Standard');
  });

  it('should call onExecutionEngineChange when execution engine is changed', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    const select = screen.getByTestId('execution-engine');
    fireEvent.change(select, { target: { value: 'Stateless' } });

    expect(defaultProps.onExecutionEngineChange).toHaveBeenCalledWith('Stateless');
  });

  it('should render execution engine select with all options', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    const select = screen.getByTestId('execution-engine');
    const options = Array.from(select.querySelectorAll('option')).map(opt => opt.textContent);
    
    expect(options).toContain('Inherited');
    expect(options).toContain('Standard');
    expect(options).toContain('Stateless');
  });

  it('should render flowfile concurrency select with correct value', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    const select = screen.getByTestId('flowfile-concurrency') as HTMLSelectElement;
    expect(select).toHaveValue('Unbounded');
  });

  it('should call onFlowFileConcurrencyChange when flowfile concurrency is changed', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    const select = screen.getByTestId('flowfile-concurrency');
    fireEvent.change(select, { target: { value: 'Single FlowFile Per Node' } });

    expect(defaultProps.onFlowFileConcurrencyChange).toHaveBeenCalledWith('Single FlowFile Per Node');
  });

  it('should render flowfile concurrency select with all options', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    const select = screen.getByTestId('flowfile-concurrency');
    const options = Array.from(select.querySelectorAll('option')).map(opt => opt.textContent);
    
    expect(options).toContain('Single FlowFile Per Node');
    expect(options).toContain('Single Batch Per Node');
    expect(options).toContain('Unbounded');
  });

  it('should render default flowfile expiration field with correct value', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    const input = screen.getByTestId('default-flowfile-expiration') as HTMLInputElement;
    expect(input).toHaveValue('0 Sec');
  });

  it('should call onDefaultFlowFileExpirationChange when expiration is changed', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    const input = screen.getByTestId('default-flowfile-expiration');
    fireEvent.change(input, { target: { value: '10 Sec' } });

    expect(defaultProps.onDefaultFlowFileExpirationChange).toHaveBeenCalledWith('10 Sec');
  });

  it('should render default back pressure threshold field with correct value', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    const input = screen.getByTestId('default-back-pressure-threshold') as HTMLInputElement;
    expect(input).toHaveValue('10000');
  });

  it('should call onDefaultBackPressureObjectThresholdChange when threshold is changed', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    const input = screen.getByTestId('default-back-pressure-threshold');
    fireEvent.change(input, { target: { value: '5000' } });

    expect(defaultProps.onDefaultBackPressureObjectThresholdChange).toHaveBeenCalledWith('5000');
  });

  it('should use FormFieldWithTooltip by default for flowfile expiration', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    expect(screen.getByTestId('form-field-with-tooltip-default-flowfile-expiration')).toBeInTheDocument();
    expect(screen.getByTestId('tooltip-label-default-flowfile-expiration')).toHaveTextContent('Default FlowFile Expiration');
  });

  it('should use FormFieldWithTooltip by default for back pressure threshold', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    expect(screen.getByTestId('form-field-with-tooltip-default-back-pressure-threshold')).toBeInTheDocument();
    expect(screen.getByTestId('tooltip-label-default-back-pressure-threshold')).toHaveTextContent('Default Back Pressure Object Threshold');
  });

  it('should use FormFieldLabel when useFormFieldWithTooltip is false for flowfile expiration', () => {
    render(<ProcessGroupCommonFields {...defaultProps} useFormFieldWithTooltip={false} />);

    expect(screen.queryByTestId('form-field-with-tooltip-default-flowfile-expiration')).not.toBeInTheDocument();
    expect(screen.getByTestId('label-default-flowfile-expiration')).toHaveTextContent('Default FlowFile Expiration');
  });

  it('should use FormFieldLabel when useFormFieldWithTooltip is false for back pressure threshold', () => {
    render(<ProcessGroupCommonFields {...defaultProps} useFormFieldWithTooltip={false} />);

    expect(screen.queryByTestId('form-field-with-tooltip-default-back-pressure-threshold')).not.toBeInTheDocument();
    expect(screen.getByTestId('label-default-back-pressure-threshold')).toHaveTextContent('Default Back Pressure Object Threshold');
  });

  it('should render with empty parameter context', () => {
    render(<ProcessGroupCommonFields {...defaultProps} parameterContext="" />);

    const parameterContextInput = screen.getByTestId('parameter-context') as HTMLInputElement;
    expect(parameterContextInput).toHaveValue('');
  });

  it('should render with different execution engine values', () => {
    const { rerender } = render(<ProcessGroupCommonFields {...defaultProps} executionEngine="Inherited" />);
    expect(screen.getByTestId('execution-engine')).toHaveValue('Inherited');

    rerender(<ProcessGroupCommonFields {...defaultProps} executionEngine="Stateless" />);
    expect(screen.getByTestId('execution-engine')).toHaveValue('Stateless');
  });

  it('should render with different flowfile concurrency values', () => {
    const { rerender } = render(<ProcessGroupCommonFields {...defaultProps} flowFileConcurrency="Single FlowFile Per Node" />);
    expect(screen.getByTestId('flowfile-concurrency')).toHaveValue('Single FlowFile Per Node');

    rerender(<ProcessGroupCommonFields {...defaultProps} flowFileConcurrency="Single Batch Per Node" />);
    expect(screen.getByTestId('flowfile-concurrency')).toHaveValue('Single Batch Per Node');
  });

  it('should render custom tooltip for Add button', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    const tooltip = screen.getByTestId('custom-tooltip');
    expect(tooltip).toHaveAttribute('title', 'Add Parameter Context');
  });

  it('should handle edge case with very long parameter context value', () => {
    const longContext = 'A'.repeat(1000);
    render(<ProcessGroupCommonFields {...defaultProps} parameterContext={longContext} />);

    const parameterContextInput = screen.getByTestId('parameter-context') as HTMLInputElement;
    expect(parameterContextInput).toHaveValue(longContext);
  });

  it('should handle edge case with special characters in values', () => {
    render(<ProcessGroupCommonFields 
      {...defaultProps} 
      defaultFlowFileExpiration="<script>alert('xss')</script>"
      defaultBackPressureObjectThreshold="5000 & more"
    />);

    expect(screen.getByTestId('default-flowfile-expiration')).toHaveValue("<script>alert('xss')</script>");
    expect(screen.getByTestId('default-back-pressure-threshold')).toHaveValue("5000 & more");
  });

  it('should maintain checkbox state across re-renders', () => {
    const { rerender } = render(<ProcessGroupCommonFields {...defaultProps} applyRecursively={false} />);
    
    let checkbox = screen.getByTestId('custom-checkbox') as HTMLInputElement;
    expect(checkbox).not.toBeChecked();

    rerender(<ProcessGroupCommonFields {...defaultProps} applyRecursively={true} />);
    checkbox = screen.getByTestId('custom-checkbox') as HTMLInputElement;
    expect(checkbox).toBeChecked();
  });

  it('should render all required fields as required', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    expect(screen.getByTestId('execution-engine')).toHaveAttribute('required');
    expect(screen.getByTestId('flowfile-concurrency')).toHaveAttribute('required');
    expect(screen.getByTestId('default-flowfile-expiration')).toHaveAttribute('required');
    expect(screen.getByTestId('default-back-pressure-threshold')).toHaveAttribute('required');
  });

  it('should not call onChange handlers when not interacted with', () => {
    render(<ProcessGroupCommonFields {...defaultProps} />);

    expect(defaultProps.onApplyRecursivelyChange).not.toHaveBeenCalled();
    expect(defaultProps.onExecutionEngineChange).not.toHaveBeenCalled();
    expect(defaultProps.onFlowFileConcurrencyChange).not.toHaveBeenCalled();
    expect(defaultProps.onDefaultFlowFileExpirationChange).not.toHaveBeenCalled();
    expect(defaultProps.onDefaultBackPressureObjectThresholdChange).not.toHaveBeenCalled();
  });

  it('should render correctly with minimal props and useFormFieldWithTooltip true', () => {
    const minimalProps = {
      parameterContext: '',
      applyRecursively: false,
      onApplyRecursivelyChange: jest.fn(),
      executionEngine: '',
      onExecutionEngineChange: jest.fn(),
      flowFileConcurrency: '',
      onFlowFileConcurrencyChange: jest.fn(),
      defaultFlowFileExpiration: '',
      onDefaultFlowFileExpirationChange: jest.fn(),
      defaultBackPressureObjectThreshold: '',
      onDefaultBackPressureObjectThresholdChange: jest.fn(),
      useFormFieldWithTooltip: true,
    };

    render(<ProcessGroupCommonFields {...minimalProps} />);

    expect(screen.getByTestId('parameter-context')).toHaveValue('');
    expect(screen.getByTestId('execution-engine')).toHaveValue('');
    expect(screen.getByTestId('flowfile-concurrency')).toHaveValue('');
  });
});
