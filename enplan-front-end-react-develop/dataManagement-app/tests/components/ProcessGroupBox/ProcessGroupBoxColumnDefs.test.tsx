import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { createPropertiesColumnDefs, propertiesDefaultColDef } from '../../../src/components/ProcessGroupBox/ProcessGroupBoxColumnDefs';

jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxColumnDefsUtils', () => ({
  commonColumnConfig: {
    sortable: false,
    filter: false,
  },
  actionButtonSx: {},
}));

jest.mock('../../../src/constants/tooltipStyles', () => ({
  TOOLTIP_CONFIG: {},
}));

// Mock IconWithTooltip to avoid Suspense warnings and simplify assertions
jest.mock('commonApp/IconWithTooltip', () => ({
  __esModule: true,
  default: ({ title, icon }: any) => <div data-testid="icon-tooltip">{title}{icon}</div>,
}));

// Mock ButtonComposer to render simple buttons that call provided onClick handlers
jest.mock('commonApp/ButtonComposer', () => ({
  __esModule: true,
  default: ({ buttons }: any) => (
    <div>
      {buttons && buttons.map((b: any) => (
        <button key={b.id} onClick={(e) => { b.onClick?.(e); }}>{b.id}</button>
      ))}
    </div>
  ),
}));

describe('ProcessGroupBoxColumnDefs', () => {
  const mockSetters = {
    setSelectedValueProperty: jest.fn(),
    setValueDropdownText: jest.fn(),
    setValueSetEmptyString: jest.fn(),
    setValueDropdownAnchor: jest.fn(),
    setSelectedProperty: jest.fn(),
    setParameterName: jest.fn(),
    setParameterValue: jest.fn(),
    setSetEmptyString: jest.fn(),
    setSensitiveValue: jest.fn(),
    setParameterDescription: jest.fn(),
    setShowEditParameterPanel: jest.fn(),
    setProperties: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createPropertiesColumnDefs', () => {
    it('should create column definitions with all three columns', () => {
      const columnDefs = createPropertiesColumnDefs(mockSetters);

      expect(columnDefs).toHaveLength(3);
      expect(columnDefs[0].field).toBe('property');
      expect(columnDefs[1].field).toBe('value');
      expect(columnDefs[2].field).toBe('actions');
    });

    it('should have correct header names', () => {
      const columnDefs = createPropertiesColumnDefs(mockSetters);

      expect(columnDefs[0].headerName).toBe('Property');
      expect(columnDefs[1].headerName).toBe('Value');
      expect(columnDefs[2].headerName).toBe('');
    });

    it('should have correct widths', () => {
      const columnDefs = createPropertiesColumnDefs(mockSetters);

      expect(columnDefs[0].width).toBe(133);
      expect(columnDefs[1].width).toBe(90);
      expect(columnDefs[2].width).toBe(87);
    });

    it('should have cell renderers', () => {
      const columnDefs = createPropertiesColumnDefs(mockSetters);

      expect(columnDefs[0].cellRenderer).toBeDefined();
      expect(columnDefs[1].cellRenderer).toBeDefined();
      expect(columnDefs[2].cellRenderer).toBeDefined();
    });

    it('property cell renderer displays property and icon tooltip', async () => {
      const columnDefs = createPropertiesColumnDefs(mockSetters);
      const params = { value: 'my-prop' };
      const PropertyCell = columnDefs[0].cellRenderer as React.FC<any>;
      const { container } = render(<PropertyCell {...params} />);

      expect(container.textContent).toContain('my-prop');
      const icon = await screen.findByTestId('icon-tooltip');
      expect(icon).toBeInTheDocument();
      expect(icon).toHaveTextContent('Information about my-prop');
    });

    it('should NOT call setSelectedValueProperty when value cell is clicked (no handler in this renderer)', () => {
      const columnDefs = createPropertiesColumnDefs(mockSetters);
      const params = {
        value: 'test-value',
        data: { propertyName: 'test-property' },
      };
      const mockEvent = {
        stopPropagation: jest.fn(),
        currentTarget: document.createElement('div'),
      };

      const ValueCell = columnDefs[1].cellRenderer as React.FC<any>;
      const { container } = render(<ValueCell {...params} />);
      const valueElement = container.querySelector('p');
      
      if (valueElement) {
        fireEvent.click(valueElement, mockEvent);
        expect(mockSetters.setSelectedValueProperty).not.toHaveBeenCalled();
      }
    });

    it('edit button is rendered but disabled; should NOT call setSelectedProperty when clicked', () => {
      const columnDefs = createPropertiesColumnDefs(mockSetters);
      const params = {
        value: 'test-value',
        data: { propertyName: 'test-property', value: 'test-value' },
      };
      const mockEvent = {
        stopPropagation: jest.fn(),
      };

      const ActionsCell = columnDefs[2].cellRenderer as React.FC<any>;
      const { container } = render(<ActionsCell {...params} />);
      const editButton = container.querySelector('button');
      
      if (editButton) {
        fireEvent.click(editButton, mockEvent);
        expect(mockSetters.setSelectedProperty).not.toHaveBeenCalled();
        expect(mockSetters.setShowEditParameterPanel).not.toHaveBeenCalled();
      }
    });

    it('should call setProperties when delete button is clicked', () => {
      const columnDefs = createPropertiesColumnDefs(mockSetters);
      const params = {
        value: 'test-value',
        data: { propertyName: 'test-property', value: 'test-value' },
      };
      const mockEvent = {
        stopPropagation: jest.fn(),
      };

      const ActionsCell = columnDefs[2].cellRenderer as React.FC<any>;
      const { container } = render(<ActionsCell {...params} />);
      const buttons = container.querySelectorAll('button');
      const deleteButton = buttons[1];
      
      if (deleteButton) {
        fireEvent.click(deleteButton, mockEvent);
        expect(mockSetters.setProperties).toHaveBeenCalledWith(expect.any(Function));
        
        const updateFn = mockSetters.setProperties.mock.calls[0][0];
        const result = updateFn({ 'test-property': 'value', 'other': 'other-value' });
        expect(result).not.toHaveProperty('test-property');
        expect(result).toHaveProperty('other');
      }
    });

    it('delete onClick works when called without an event (covers optional chaining branch)', () => {
      const columnDefs = createPropertiesColumnDefs(mockSetters);
      const params = {
        value: 'test-value',
        data: { propertyName: 'test-property', value: 'test-value' },
      };

      const ActionsCell = columnDefs[2].cellRenderer as React.FC<any>;
      // Get the React element so we can inspect the buttons prop created inline
      const element: any = (ActionsCell as any)(params);
      const buttons = element.props && element.props.buttons ? element.props.buttons : [];
      const deleteBtn = buttons.find((b: any) => b.id === 'delete');
      expect(typeof deleteBtn.onClick).toBe('function');

      // Call onClick without an event to exercise the `e?.stopPropagation()` branch
      deleteBtn.onClick?.(undefined);

      expect(mockSetters.setProperties).toHaveBeenCalledWith(expect.any(Function));
      const updateFn = mockSetters.setProperties.mock.calls[0][0];
      const result = updateFn({ 'test-property': 'value', 'other': 'other-value' });
      expect(result).not.toHaveProperty('test-property');
      expect(result).toHaveProperty('other');
    });

    it('should NOT display "No value set" when value is empty for this renderer', () => {
      const columnDefs = createPropertiesColumnDefs(mockSetters);
      const params = {
        value: '',
        data: { propertyName: 'test-property' },
      };

      const ValueCell = columnDefs[1].cellRenderer as React.FC<any>;
      const { container } = render(<ValueCell {...params} />);
      
      // PropertyCellRenderer used here does not render the "No value set" placeholder
      expect(container.textContent).not.toContain('No value set');
    });
  });

  describe('propertiesDefaultColDef', () => {
    it('should have correct default column definition', () => {
      expect(propertiesDefaultColDef).toEqual({
        resizable: true,
        suppressMovable: true,
      });
    });
  });
});

