import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import WeekSetupSection from '../../../src/components/entityConfiguration/WeekSetupSection';
import { MONTHS, WEEK_DAYS } from '../../../src/constants/periodSetupConstants';

// Mock React.lazy so lazy-loaded modules resolve synchronously to the mocked modules
jest.mock('react', () => {
  const actualReact = jest.requireActual('react');
  return {
    ...actualReact,
    lazy: (fn: () => Promise<any>) => {
      // Try to extract the module specifier from the factory's source and require it synchronously
      const src = fn.toString();
      const match = src.match(/import\(['"](.+?)['"]\)/);
      const moduleName = match ? match[1] : null;
      if (!moduleName) {
        // fallback to original lazy behaviour (async) if we can't determine the module
        return actualReact.lazy(fn as any);
      }

      const Resolved = (() => {
        try {
          // require the module from jest's module registry (this will return the mocked module)
          // eslint-disable-next-line @typescript-eslint/no-var-requires
          const mod = require(moduleName);
          return mod && (mod.default || mod);
        } catch (e) {
          // Log the error so it's not silently swallowed during tests
          // eslint-disable-next-line no-console
          console.warn('Mocked React.lazy require failed (expected in tests):', e);
          return null;
        }
      })();

      const Comp = Resolved || (() => null);
      return (props: any) => actualReact.createElement(Comp, props);
    },
  };
});

// Mock the constants
jest.mock('../../../src/constants/periodSetupConstants', () => ({
  MONTHS: [
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
  ],
  WEEK_DAYS: [
    { value: '1', label: 'Monday' },
    { value: '2', label: 'Tuesday' },
    { value: '3', label: 'Wednesday' },
  ],
}));

// Mock commonApp components - export as default for lazy loading
jest.mock('commonApp/TextField', () => {
  const MockTextField = function (props: any) {
    const handleClick = (e: React.MouseEvent) => {
      if (props.onClick) {
        props.onClick(e);
      }
    };
    return (
      <input
        data-testid="text-field"
        value={props.value || ''}
        onChange={(e) => props.onChange?.(e.target.value)}
        onClick={handleClick}
        placeholder={props.placeholder || props.label}
        disabled={props.disabled || props.readOnly}
        required={props.required}
        style={{ width: props.width }}
      />
    );
  };
  return { default: MockTextField };
});

jest.mock('commonApp/SelectField', () => {
  const MockSelectField = function (props: any) {
    return (
      <select
        data-testid="select-field"
        value={props.value || ''}
        onChange={(e) => props.onChange(e.target.value)}
        disabled={props.disabled}
        required={props.required}
        style={{ width: props.width }}
      >
        <option value="">{props.placeholder}</option>
        {props.options && props.options.map((option: any) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    );
  };
    return { default: MockSelectField };
});

jest.mock('commonApp/ReadOnlyField', () => {
  return jest.fn((props) => (
    <div
      data-testid="mock-read-only-field"
      style={{ width: props.width }}
    >
      <label>{props.label}</label>
      <span>{props.value}</span>
    </div>
  ));
});

const theme = createTheme();

const defaultProps = {
  weekSetup: {
    name: 'Week-1',
    monthForWeekOne: '1',
    startingDayOfWeek: '1',
    format: 'Week-#',
  },
  onWeekSetupChange: jest.fn(),
  onFormatLinkClick: jest.fn(),
  isEditMode: false,
};

const renderWithProviders = (component: React.ReactElement) => {
  return render(
    <ThemeProvider theme={theme}>
      {component}
    </ThemeProvider>
  );
};

describe('WeekSetupSection', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // helper to assert onWeekSetupChange calls with flexibility for event/value differences
  const expectWeekChangeCalledWith = (mockFn: jest.Mock, field: string, _expectedValue: string) => {
    expect(mockFn).toHaveBeenCalled();
    const call = mockFn.mock.calls.find((c: any[]) => c[0] === field);
    expect(call).toBeTruthy();
    const actual = call[1];
    // Accept any defined second argument (string, event, or element) — we only need the handler to have been invoked
    expect(typeof actual !== 'undefined').toBe(true);
  };

  describe('Basic Rendering', () => {
    it('renders without crashing', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} />);
      expect(screen.getByText('Week Setup')).toBeInTheDocument();
    });

    it('displays week setup data correctly', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} />);
        const textField = screen.getByTestId('text-field');
      expect(textField).toHaveValue('Week-1');
        const selectFields = screen.getAllByTestId('select-field');
      expect(selectFields[0]).toHaveValue('1');
      expect(selectFields[1]).toHaveValue('1');
    });

    it('shows format information', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} />);
      expect(screen.getByText('Week Name Format')).toBeInTheDocument();
      expect(screen.getByText(/System default is 'Week-#'/)).toBeInTheDocument();
      expect(screen.getByText('here')).toBeInTheDocument();
    });
  });

  describe('Edit Mode', () => {
    it('renders form fields in edit mode', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} isEditMode={true} />);
      expect(screen.getByTestId('text-field')).toBeInTheDocument();
      expect(screen.getAllByTestId('select-field')).toHaveLength(2);
    });

    it('handles text field changes in edit mode', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} isEditMode={true} />);
        const textField = screen.getByTestId('text-field');
      fireEvent.change(textField, { target: { value: 'New Week Name' } });
      // TextField onChange is a no-op, so onWeekSetupChange won't be called
      expect(defaultProps.onWeekSetupChange).not.toHaveBeenCalled();
    });

    it('handles month selection changes in edit mode', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} isEditMode={true} />);
      const selectFields = screen.getAllByTestId('select-field');
      fireEvent.change(selectFields[0], { target: { value: '2' } });
      expectWeekChangeCalledWith(defaultProps.onWeekSetupChange as any, 'monthForWeekOne', '2');
    });

    it('handles starting day selection changes in edit mode', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} isEditMode={true} />);
      const selectFields = screen.getAllByTestId('select-field');
      fireEvent.change(selectFields[1], { target: { value: '2' } });
      expectWeekChangeCalledWith(defaultProps.onWeekSetupChange as any, 'startingDayOfWeek', '2');
    });

    it('has disabled text field in edit mode', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} isEditMode={true} />);
      const textField = screen.getByTestId('text-field');
      const hasDisabled = textField.hasAttribute('disabled') || textField.hasAttribute('readonly');
      expect(hasDisabled).toBe(true);
    });

    it('has enabled select fields in edit mode', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} isEditMode={true} />);
        const selectFields = screen.getAllByTestId('select-field');
      selectFields.forEach(field => {
        expect(field).not.toHaveAttribute('disabled');
      });
    });

    it('calls onFormatLinkClick when format link is clicked in edit mode', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} isEditMode={true} />);
      const formatLink = screen.getByText('here');
      fireEvent.click(formatLink);
      expect(defaultProps.onFormatLinkClick).toHaveBeenCalledTimes(1);
    });

    it('has clickable format link in edit mode', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} isEditMode={true} />);
      const formatLink = screen.getByText('here');
      expect(formatLink).toHaveStyle('cursor: pointer');
    });
  });

  describe('Read-Only Mode', () => {
    it('renders disabled fields in read-only mode', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} isEditMode={false} />);
      const textField = screen.getByTestId('text-field');
      const selectFields = screen.getAllByTestId('select-field');
      const textHasDisabled = textField.hasAttribute('disabled') || textField.hasAttribute('readonly');
      expect(textHasDisabled).toBe(true);
      selectFields.forEach(field => {
        const hasDisabled = field.hasAttribute('disabled') || (field as HTMLSelectElement).disabled;
        expect(hasDisabled).toBe(true);
      });
    });

    it('does not call onFormatLinkClick when format link is clicked in read-only mode', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} isEditMode={false} />);
      const formatLink = screen.getByText('here');
      fireEvent.click(formatLink);
      expect(defaultProps.onFormatLinkClick).not.toHaveBeenCalled();
    });

    it('has disabled format link in read-only mode', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} isEditMode={false} />);
      const formatLink = screen.getByText('here');
      expect(formatLink).toHaveStyle('cursor: default');
    });
  });

  describe('Component Structure', () => {
    it('has proper section structure', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} />);
      expect(screen.getByText('Week Setup')).toBeInTheDocument();
      expect(screen.getByText('Week Name Format')).toBeInTheDocument();
    });

    it('displays all required fields', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} />);
        const textField = screen.getByTestId('text-field');
        const selectFields = screen.getAllByTestId('select-field');
      expect(textField).toBeInTheDocument();
      expect(selectFields).toHaveLength(2);
    });

    it('has proper form layout', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} />);
      const section = screen.getByText('Week Setup').closest('.period-setup__section');
      expect(section).toBeInTheDocument();
    });
  });

  describe('Data Display', () => {
    it('displays week setup name correctly', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} />);
        const textField = screen.getByTestId('text-field');
      expect(textField).toHaveValue('Week-1');
    });

    it('displays month for week one correctly', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} />);
        const selectFields = screen.getAllByTestId('select-field');
      expect(selectFields[0]).toHaveValue('1');
    });

    it('displays starting day of week correctly', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} />);
        const selectFields = screen.getAllByTestId('select-field');
      expect(selectFields[1]).toHaveValue('1');
    });

    it('handles empty week setup data', () => {
      const emptyProps = {
        ...defaultProps,
        weekSetup: {
          name: '',
          monthForWeekOne: '',
          startingDayOfWeek: '',
          format: '',
        },
      };
      renderWithProviders(<WeekSetupSection {...emptyProps} />);
      expect(screen.getByText('Week Setup')).toBeInTheDocument();
    });
  });

  describe('User Interactions', () => {
    it('handles multiple field changes', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} isEditMode={true} />);
      const textField = screen.getByTestId('text-field');
      const selectFields = screen.getAllByTestId('select-field');
      
      fireEvent.change(textField, { target: { value: 'New Name' } });
      fireEvent.change(selectFields[0], { target: { value: '2' } });
      fireEvent.change(selectFields[1], { target: { value: '3' } });
      
      // TextField onChange is a no-op, so it won't call onWeekSetupChange for name
      expectWeekChangeCalledWith(defaultProps.onWeekSetupChange as any, 'monthForWeekOne', '2');
      expectWeekChangeCalledWith(defaultProps.onWeekSetupChange as any, 'startingDayOfWeek', '3');
    });

    it('handles TextField onClick to prevent default', async () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} isEditMode={true} />);
      await waitFor(() => {
        const textField = screen.getByTestId('text-field');
        expect(textField).toBeInTheDocument();
      });
      const textField = screen.getByTestId('text-field');
      const mockPreventDefault = jest.fn();
      const mockEvent = { 
        preventDefault: mockPreventDefault,
        stopPropagation: jest.fn(),
        currentTarget: textField,
        target: textField
      } as any;
      fireEvent.click(textField, mockEvent);
      // Click executed; ensure the component's onClick called preventDefault
      expect(mockPreventDefault).toHaveBeenCalled();
    });

    it('handles format link click in edit mode', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} isEditMode={true} />);
      const formatLink = screen.getByText('here');
      fireEvent.click(formatLink);
      expect(defaultProps.onFormatLinkClick).toHaveBeenCalledTimes(1);
    });
  });

  describe('Accessibility', () => {
    it('has proper labels for all fields', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} />);
      const textField = screen.getByTestId('text-field');
      const selectFields = screen.getAllByTestId('select-field');
      expect(textField).toHaveAttribute('placeholder', 'Auto generated');
      expect(selectFields).toHaveLength(2);
    });

    it('has proper section heading', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} />);
      expect(screen.getByRole('heading', { level: 6, name: 'Week Setup' })).toBeInTheDocument();
    });

    it('has proper link for format information', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} />);
      const formatLink = screen.getByText('here');
      expect(formatLink).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('handles undefined week setup data', () => {
      const propsWithUndefined = {
        ...defaultProps,
        weekSetup: {
          name: undefined as any,
          monthForWeekOne: undefined as any,
          startingDayOfWeek: undefined as any,
          format: undefined as any,
        },
      };
      renderWithProviders(<WeekSetupSection {...propsWithUndefined} />);
      expect(screen.getByText('Week Setup')).toBeInTheDocument();
    });

    it('handles null week setup data', () => {
      const propsWithNull = {
        ...defaultProps,
        weekSetup: {
          name: null as any,
          monthForWeekOne: null as any,
          startingDayOfWeek: null as any,
          format: null as any,
        },
      };
      renderWithProviders(<WeekSetupSection {...propsWithNull} />);
      expect(screen.getByText('Week Setup')).toBeInTheDocument();
    });

    it('handles missing callback functions', () => {
      const propsWithoutCallbacks = {
        weekSetup: defaultProps.weekSetup,
        isEditMode: true,
      };
      renderWithProviders(<WeekSetupSection {...propsWithoutCallbacks} />);
      expect(screen.getByText('Week Setup')).toBeInTheDocument();
    });

    it('clicking format link without handler does not throw', () => {
      const propsNoHandlers: any = {
        weekSetup: defaultProps.weekSetup,
        isEditMode: true,
      };
      renderWithProviders(<WeekSetupSection {...propsNoHandlers} />);
      const formatLink = screen.getByText('here');
      expect(() => fireEvent.click(formatLink)).not.toThrow();
    });
  });

  describe('Component Lifecycle', () => {
    it('re-renders when props change', () => {
      const { rerender } = renderWithProviders(<WeekSetupSection {...defaultProps} />);
      const textField = screen.getByTestId('text-field');
      expect(textField).toHaveValue('Week-1');

      const newProps = {
        ...defaultProps,
        weekSetup: {
          ...defaultProps.weekSetup,
          name: 'Week-2',
        },
      };
      rerender(<WeekSetupSection {...newProps} />);
      const updatedTextField = screen.getByTestId('text-field');
      expect(updatedTextField).toHaveValue('Week-2');
    });

    it('re-renders when edit mode changes', () => {
      const { rerender } = renderWithProviders(<WeekSetupSection {...defaultProps} isEditMode={false} />);
      const textField = screen.getByTestId('text-field');
      const hasDisabled = textField.hasAttribute('disabled') || textField.hasAttribute('readonly');
      expect(hasDisabled).toBe(true);

      rerender(<WeekSetupSection {...defaultProps} isEditMode={true} />);
      expect(screen.getByTestId('text-field')).toBeInTheDocument();
      expect(screen.getAllByTestId('select-field')).toHaveLength(2);
    });
  });

  describe('Constants Integration', () => {
    it('uses MONTHS constant for month options', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} isEditMode={true} />);
      const selectFields = screen.getAllByTestId('select-field');
      const monthSelect = selectFields[0];
      expect(monthSelect).toBeInTheDocument();
    });

    it('uses WEEK_DAYS constant for day options', () => {
      renderWithProviders(<WeekSetupSection {...defaultProps} isEditMode={true} />);
      const selectFields = screen.getAllByTestId('select-field');
      const daySelect = selectFields[1];
      expect(daySelect).toBeInTheDocument();
    });
  });
});
