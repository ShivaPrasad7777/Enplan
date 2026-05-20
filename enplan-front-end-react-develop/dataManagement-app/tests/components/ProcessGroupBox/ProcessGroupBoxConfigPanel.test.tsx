import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import ProcessGroupBoxConfigPanel from '../../../src/components/ProcessGroupBox/ProcessGroupBoxConfigPanel';

// Mock dependencies
jest.mock('commonApp/Panel', () => {
  return ({ children, isOpen, onClose, title, resetButtonLabel, submitButtonLabel, onReset, onSubmit, showResetButton, showSubmitButton, submitButtonDisabled }: any) => {
    if (!isOpen) return null;
    return (
      <div data-testid="panel">
        <div data-testid="panel-title">{title}</div>
        {showResetButton && (
          <button data-testid="reset-button" onClick={onReset}>
            {resetButtonLabel}
          </button>
        )}
        {showSubmitButton && (
          <button data-testid="submit-button" onClick={onSubmit} disabled={submitButtonDisabled}>
            {submitButtonLabel}
          </button>
        )}
        {children}
      </div>
    );
  };
});

jest.mock('commonApp/CustomCheckbox', () => {
  return ({ checked, onChange }: any) => (
    <input
      type="checkbox"
      data-testid="custom-checkbox"
      checked={checked}
      onChange={onChange}
    />
  );
});

jest.mock('commonApp/CustomTooltip', () => {
  return ({ children, title }: any) => (
    <div data-testid="custom-tooltip" title={title}>
      {children}
    </div>
  );
});

// Mock ActionButton used to render the Add icon inside the tooltip
jest.mock('commonApp/ActionButton', () => {
  return ({ icon, onClick, disabled, text }: any) => (
    <button data-testid="action-button" onClick={onClick} disabled={disabled}>
      {icon}
      {text}
    </button>
  );
});

// Mock TextField used for parameter context (readOnly in the component)
jest.mock('commonApp/TextField', () => {
  return ({ id, value, onChange, placeholder, required, fullWidth, size, readOnly }: any) => (
    <div data-testid="text-field-mock">
      <input
        aria-label=""
        data-fullwidth={fullWidth}
        data-size={size}
        placeholder={placeholder}
        type="text"
        value={value}
        readOnly={readOnly}
        onChange={(e) => onChange && onChange(e.target.value)}
      />
    </div>
  );
});

jest.mock('../../../src/components/ProcessGroupBox/FormFieldLabel', () => {
  return ({ htmlFor, children }: any) => (
    <label htmlFor={htmlFor} data-testid="form-field-label">
      {children}
    </label>
  );
});

jest.mock('../../../src/components/ProcessGroupBox/FormFieldWithTooltip', () => {
  return ({ htmlFor, label, tooltipTitle, children }: any) => (
    <div data-testid="form-field-with-tooltip">
      <label htmlFor={htmlFor} data-testid="tooltip-label">
        {label}
      </label>
      <div data-testid="tooltip-title">{tooltipTitle}</div>
      {children}
    </div>
  );
});

jest.mock('../../../src/components/ProcessGroupBox/StandardTextField', () => {
  return ({ id, value, onChange, placeholder, required }: any) => (
    <input
      data-testid={`standard-textfield-${id}`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      required={required}
    />
  );
});

jest.mock('../../../src/components/ProcessGroupBox/StandardSelectField', () => {
  return ({ id, value, onChange, options, placeholder, required }: any) => (
    <select
      data-testid={`standard-selectfield-${id}`}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      data-placeholder={placeholder}
      required={required}
    >
      {options?.map((opt: string) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  );
});

jest.mock('@mui/material', () => ({
  Box: ({ children, sx, ...props }: any) => (
    <div style={sx} {...props}>
      {children}
    </div>
  ),
  Tabs: ({ children, value, onChange }: any) => (
    <div data-testid="tabs" data-value={value}>
      {React.Children.map(children, (child, index) =>
        React.cloneElement(child, {
          onClick: () => onChange({}, index),
        })
      )}
    </div>
  ),
  Tab: ({ label, ...props }: any) => (
    <button data-testid={`tab-${label}`} {...props}>
      {label}
    </button>
  ),
  TextField: ({ id, value, onChange, placeholder, multiline, rows, ...props }: any) => (
    <textarea
      data-testid={`mui-textfield-${id}`}
      value={value}
      onChange={(e) => onChange({ target: { value: e.target.value } })}
      placeholder={placeholder}
      rows={rows}
      {...props}
    />
  ),
}));

jest.mock('@carbon/icons-react', () => ({
  Add: ({ size }: any) => <svg data-testid="add-icon" width={size} height={size} />,
  InformationFilled: ({ size }: any) => <svg data-testid="info-icon" width={size} height={size} />,
}));

// Mock the lazy-loaded IconWithTooltip so Suspense resolves synchronously in tests
jest.mock('commonApp/IconWithTooltip', () => ({
  __esModule: true,
  default: ({ icon, title }: any) => (
    <div data-testid="mock-icon-with-tooltip" title={title}>
      {icon}
    </div>
  ),
}));

describe('ProcessGroupBoxConfigPanel', () => {
  const mockOnClose = jest.fn();
  const mockOnTabChange = jest.fn();
  const mockOnConfigNameChange = jest.fn();
  const mockOnParameterContextChange = jest.fn();
  const mockOnApplyRecursivelyChange = jest.fn();
  const mockOnExecutionEngineChange = jest.fn();
  const mockOnFlowFileConcurrencyChange = jest.fn();
  const mockOnDefaultFlowFileExpirationChange = jest.fn();
  const mockOnDefaultBackPressureObjectThresholdChange = jest.fn();
  const mockOnCommentsChange = jest.fn();
  const mockOnReset = jest.fn();
  const mockOnApply = jest.fn();

  const defaultProps = {
    isOpen: true,
    onClose: mockOnClose,
    configTabValue: 0,
    onTabChange: mockOnTabChange,
    configName: 'Test Process Group',
    onConfigNameChange: mockOnConfigNameChange,
    parameterContext: '',
    onParameterContextChange: mockOnParameterContextChange,
    applyRecursively: false,
    onApplyRecursivelyChange: mockOnApplyRecursivelyChange,
    executionEngine: 'Inherited',
    onExecutionEngineChange: mockOnExecutionEngineChange,
    flowFileConcurrency: 'Single Batch Per Node',
    onFlowFileConcurrencyChange: mockOnFlowFileConcurrencyChange,
    defaultFlowFileExpiration: '0 Sec',
    onDefaultFlowFileExpirationChange: mockOnDefaultFlowFileExpirationChange,
    defaultBackPressureObjectThreshold: '10000',
    onDefaultBackPressureObjectThresholdChange: mockOnDefaultBackPressureObjectThresholdChange,
    comments: '',
    onCommentsChange: mockOnCommentsChange,
    onReset: mockOnReset,
    onApply: mockOnApply,
    isApplyDisabled: false,
    isResetDisabled: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should not render when isOpen is false', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} isOpen={false} />);
      expect(screen.queryByTestId('panel')).not.toBeInTheDocument();
    });

    it('should render when isOpen is true', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} />);
      expect(screen.getByTestId('panel')).toBeInTheDocument();
    });

    it('should render panel title', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} />);
      expect(screen.getByTestId('panel-title')).toHaveTextContent('Edit Processor Group');
    });

    it('should render Reset and Apply buttons', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} />);
      expect(screen.getByTestId('reset-button')).toBeInTheDocument();
      expect(screen.getByTestId('submit-button')).toBeInTheDocument();
    });

    it('should disable Apply button when isApplyDisabled is true', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} isApplyDisabled={true} />);
      expect(screen.getByTestId('submit-button')).toBeDisabled();
    });
  });

  describe('Tabs', () => {
    it('should render Settings and Comments tabs', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} />);
      expect(screen.getByTestId('tab-Settings')).toBeInTheDocument();
      expect(screen.getByTestId('tab-Comments')).toBeInTheDocument();
    });

    it('should call onTabChange when tab is clicked', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} />);
      const commentsTab = screen.getByTestId('tab-Comments');
      fireEvent.click(commentsTab);
      expect(mockOnTabChange).toHaveBeenCalledWith({}, 1);
    });

    it('should display Settings tab content when configTabValue is 0', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} />);
      expect(screen.getByTestId('standard-textfield-config-name')).toBeInTheDocument();
    });

    it('should display Comments tab content when configTabValue is 1', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={1} />);
      expect(screen.getByTestId('mui-textfield-comments-textfield')).toBeInTheDocument();
    });
  });

  describe('Settings Tab', () => {
    it('should render all Settings fields', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} />);
      
      expect(screen.getByTestId('standard-textfield-config-name')).toBeInTheDocument();
      expect(screen.getByTestId('text-field-mock')).toBeInTheDocument();
      expect(screen.getByTestId('custom-checkbox')).toBeInTheDocument();
      expect(screen.getByTestId('standard-selectfield-execution-engine')).toBeInTheDocument();
      expect(screen.getByTestId('standard-selectfield-flowfile-concurrency')).toBeInTheDocument();
      expect(screen.getByTestId('standard-textfield-default-flowfile-expiration')).toBeInTheDocument();
      expect(screen.getByTestId('standard-textfield-default-back-pressure-threshold')).toBeInTheDocument();
    });

    it('should display current configName value', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} configName="My Process Group" />);
      expect(screen.getByTestId('standard-textfield-config-name')).toHaveValue('My Process Group');
    });

    it('should call onConfigNameChange when name field changes', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} />);
      const nameField = screen.getByTestId('standard-textfield-config-name');
      fireEvent.change(nameField, { target: { value: 'New Name' } });
      expect(mockOnConfigNameChange).toHaveBeenCalledWith('New Name');
    });

    it('should display current parameterContext value', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} parameterContext="Dataflow_Dev" />);
      const textField = screen.getByTestId('text-field-mock');
      const input = textField.querySelector('input');
      expect(input).toHaveValue('Dataflow_Dev');
    });

    it('should render parameter context as read-only (no change callback)', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} />);
      const textField = screen.getByTestId('text-field-mock');
      const input = textField.querySelector('input');
      expect(input).toHaveAttribute('readOnly');
      expect(mockOnParameterContextChange).not.toHaveBeenCalled();
    });

    it('should render Add icon beside parameter context dropdown', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} />);
      expect(screen.getByTestId('add-icon')).toBeInTheDocument();
    });

    it('should display current applyRecursively value', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} applyRecursively={true} />);
      const checkbox = screen.getByTestId('custom-checkbox');
      expect(checkbox).toBeChecked();
    });

    it('should call onApplyRecursivelyChange when checkbox changes', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} />);
      const checkbox = screen.getByTestId('custom-checkbox');
      // clicking a checkbox toggles it and triggers onChange
      fireEvent.click(checkbox);
      expect(mockOnApplyRecursivelyChange).toHaveBeenCalledWith(true);
    });

    it('should render information icon for Apply Recursively', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} />);
      expect(screen.getByTestId('info-icon')).toBeInTheDocument();
    });

    it('should display current executionEngine value', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} executionEngine="Standard" />);
      const selectField = screen.getByTestId('standard-selectfield-execution-engine');
      expect(selectField).toHaveValue('Standard');
    });

    it('should call onExecutionEngineChange when execution engine changes', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} />);
      const selectField = screen.getByTestId('standard-selectfield-execution-engine');
      fireEvent.change(selectField, { target: { value: 'Stateless' } });
      expect(mockOnExecutionEngineChange).toHaveBeenCalledWith('Stateless');
    });

    it('should display current flowFileConcurrency value', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} flowFileConcurrency="Unbounded" />);
      const selectField = screen.getByTestId('standard-selectfield-flowfile-concurrency');
      expect(selectField).toHaveValue('Unbounded');
    });

    it('should call onFlowFileConcurrencyChange when flow file concurrency changes', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} />);
      const selectField = screen.getByTestId('standard-selectfield-flowfile-concurrency');
      fireEvent.change(selectField, { target: { value: 'Single FlowFile Per Node' } });
      expect(mockOnFlowFileConcurrencyChange).toHaveBeenCalledWith('Single FlowFile Per Node');
    });

    it('should display current defaultFlowFileExpiration value', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} defaultFlowFileExpiration="10 Sec" />);
      const textField = screen.getByTestId('standard-textfield-default-flowfile-expiration');
      expect(textField).toHaveValue('10 Sec');
    });

    it('should call onDefaultFlowFileExpirationChange when flow file expiration changes', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} />);
      const textField = screen.getByTestId('standard-textfield-default-flowfile-expiration');
      fireEvent.change(textField, { target: { value: '5 Sec' } });
      expect(mockOnDefaultFlowFileExpirationChange).toHaveBeenCalledWith('5 Sec');
    });

    it('should display current defaultBackPressureObjectThreshold value', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} defaultBackPressureObjectThreshold="20000" />);
      const textField = screen.getByTestId('standard-textfield-default-back-pressure-threshold');
      expect(textField).toHaveValue('20000');
    });

    it('should call onDefaultBackPressureObjectThresholdChange when threshold changes', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} />);
      const textField = screen.getByTestId('standard-textfield-default-back-pressure-threshold');
      fireEvent.change(textField, { target: { value: '15000' } });
      expect(mockOnDefaultBackPressureObjectThresholdChange).toHaveBeenCalledWith('15000');
    });

    it('should render tooltip for Default FlowFile Expiration', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} />);
      const tooltips = screen.getAllByTestId('form-field-with-tooltip');
      // find the tooltip whose label refers to default-flowfile-expiration
      const tooltip = tooltips.find((t) => t.querySelector('[data-testid="tooltip-label"]')?.getAttribute('for') === 'default-flowfile-expiration');
      expect(tooltip).toBeTruthy();
      const titleEl = tooltip?.querySelector('[data-testid="tooltip-title"]');
      expect(titleEl).toHaveTextContent('This setting applies as the default FlowFile expiration for any new connection. Configuration of existing connections is unaffected.');
    });

    it('should render tooltip for Default Back Pressure Object Threshold', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={0} />);
      const tooltips = screen.getAllByTestId('form-field-with-tooltip');
      expect(tooltips.length).toBeGreaterThan(0);
    });
  });

  describe('Comments Tab', () => {
    it('should render comments textarea', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={1} />);
      expect(screen.getByTestId('mui-textfield-comments-textfield')).toBeInTheDocument();
    });

    it('should display current comments value', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={1} comments="Test comments" />);
      const textarea = screen.getByTestId('mui-textfield-comments-textfield');
      expect(textarea).toHaveValue('Test comments');
    });

    it('should call onCommentsChange when comments change', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} configTabValue={1} />);
      const textarea = screen.getByTestId('mui-textfield-comments-textfield');
      fireEvent.change(textarea, { target: { value: 'New comments' } });
      expect(mockOnCommentsChange).toHaveBeenCalledWith('New comments');
    });
  });

  describe('Button actions', () => {
    it('should call onReset when Reset button is clicked', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} />);
      const resetButton = screen.getByTestId('reset-button');
      fireEvent.click(resetButton);
      expect(mockOnReset).toHaveBeenCalled();
    });

    it('should call onApply when Apply button is clicked', () => {
      render(<ProcessGroupBoxConfigPanel {...defaultProps} />);
      const applyButton = screen.getByTestId('submit-button');
      fireEvent.click(applyButton);
      expect(mockOnApply).toHaveBeenCalled();
    });
  });
});

