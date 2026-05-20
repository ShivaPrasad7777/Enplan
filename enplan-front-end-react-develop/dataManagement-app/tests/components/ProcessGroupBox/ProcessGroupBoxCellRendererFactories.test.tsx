import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import {
  createPropertyCellRenderer,
  createValueCellRenderer,
  createActionsCellRenderer,
} from '../../../src/components/ProcessGroupBox/ProcessGroupBoxCellRendererFactories';

// Mock the cell renderer components
jest.mock('../../../src/components/ProcessGroupBox/ProcessGroupBoxCellRenderers', () => ({
  PropertyCellRenderer: ({ value }: any) => (
    <div data-testid="property-cell-renderer">{value}</div>
  ),
  ValueCellRenderer: ({ value, propertyName, onValueClick }: any) => (
    <div
      data-testid="value-cell-renderer"
      onClick={(e) => onValueClick && onValueClick(e, propertyName, value)}
    >
      {value || 'No value set'}
    </div>
  ),
  ActionsCellRenderer: ({ propertyName, value, onEditClick, onDeleteClick }: any) => (
    <div data-testid="actions-cell-renderer">
      <button
        data-testid="edit-button"
        onClick={(e) => onEditClick && onEditClick(e, propertyName, value)}
      >
        Edit
      </button>
      <button
        data-testid="delete-button"
        onClick={(e) => onDeleteClick && onDeleteClick(e, propertyName)}
      >
        Delete
      </button>
    </div>
  ),
}));

describe('ProcessGroupBoxCellRendererFactories', () => {
  describe('createPropertyCellRenderer', () => {
    it('should create a property cell renderer function', () => {
      const renderer = createPropertyCellRenderer();
      expect(typeof renderer).toBe('function');
    });

    it('should render PropertyCellRenderer with correct value', () => {
      const renderer = createPropertyCellRenderer();
      const params = { value: 'Test Property' };
      
      const RendererComponent = renderer(params) as React.ReactElement;
      render(RendererComponent);

      expect(screen.getByTestId('property-cell-renderer')).toBeInTheDocument();
      expect(screen.getByText('Test Property')).toBeInTheDocument();
    });

    it('should handle empty value', () => {
      const renderer = createPropertyCellRenderer();
      const params = { value: '' };
      
      const RendererComponent = renderer(params) as React.ReactElement;
      render(RendererComponent);

      expect(screen.getByTestId('property-cell-renderer')).toBeInTheDocument();
    });

    it('should handle undefined value', () => {
      const renderer = createPropertyCellRenderer();
      const params = { value: undefined };
      
      const RendererComponent = renderer(params) as React.ReactElement;
      render(RendererComponent);

      expect(screen.getByTestId('property-cell-renderer')).toBeInTheDocument();
    });

    it('should handle null value', () => {
      const renderer = createPropertyCellRenderer();
      const params = { value: null };
      
      const RendererComponent = renderer(params) as React.ReactElement;
      render(RendererComponent);

      expect(screen.getByTestId('property-cell-renderer')).toBeInTheDocument();
    });

    it('should render different values correctly', () => {
      const renderer = createPropertyCellRenderer();
      const testValues = ['Property 1', 'Property 2', 'Another Property'];

      testValues.forEach((value) => {
        const params = { value };
        const RendererComponent = renderer(params) as React.ReactElement;
        const { unmount } = render(RendererComponent);
        
        expect(screen.getByText(value)).toBeInTheDocument();
        unmount();
      });
    });
  });

  describe('createValueCellRenderer', () => {
    it('should create a value cell renderer function', () => {
      const onValueClick = jest.fn();
      const renderer = createValueCellRenderer(onValueClick);
      expect(typeof renderer).toBe('function');
    });

    it('should render ValueCellRenderer with correct props', () => {
      const onValueClick = jest.fn();
      const renderer = createValueCellRenderer(onValueClick);
      const params = {
        value: 'Test Value',
        data: { propertyName: 'testProperty' },
      };

      const RendererComponent = renderer(params) as React.ReactElement;
      render(RendererComponent);

      expect(screen.getByTestId('value-cell-renderer')).toBeInTheDocument();
      expect(screen.getByText('Test Value')).toBeInTheDocument();
    });

    it('should call onValueClick when clicked', () => {
      const onValueClick = jest.fn();
      const renderer = createValueCellRenderer(onValueClick);
      const params = {
        value: 'Test Value',
        data: { propertyName: 'testProperty' },
      };

      const RendererComponent = renderer(params) as React.ReactElement;
      render(RendererComponent);

      const valueCell = screen.getByTestId('value-cell-renderer');
      fireEvent.click(valueCell);

      expect(onValueClick).toHaveBeenCalledTimes(1);
      expect(onValueClick).toHaveBeenCalledWith(
        expect.any(Object),
        'testProperty',
        'Test Value'
      );
    });

    it('should handle empty value', () => {
      const onValueClick = jest.fn();
      const renderer = createValueCellRenderer(onValueClick);
      const params = {
        value: '',
        data: { propertyName: 'testProperty' },
      };

      const RendererComponent = renderer(params) as React.ReactElement;
      render(RendererComponent);

      expect(screen.getByText('No value set')).toBeInTheDocument();
    });

    it('should handle undefined value', () => {
      const onValueClick = jest.fn();
      const renderer = createValueCellRenderer(onValueClick);
      const params = {
        value: undefined,
        data: { propertyName: 'testProperty' },
      };

      const RendererComponent = renderer(params) as React.ReactElement;
      render(RendererComponent);

      expect(screen.getByText('No value set')).toBeInTheDocument();
    });

    it('should handle null value', () => {
      const onValueClick = jest.fn();
      const renderer = createValueCellRenderer(onValueClick);
      const params = {
        value: null,
        data: { propertyName: 'testProperty' },
      };

      const RendererComponent = renderer(params) as React.ReactElement;
      render(RendererComponent);

      expect(screen.getByText('No value set')).toBeInTheDocument();
    });

    it('should pass correct propertyName from params.data', () => {
      const onValueClick = jest.fn();
      const renderer = createValueCellRenderer(onValueClick);
      const params = {
        value: 'Some Value',
        data: { propertyName: 'customPropertyName' },
      };

      const RendererComponent = renderer(params) as React.ReactElement;
      render(RendererComponent);

      const valueCell = screen.getByTestId('value-cell-renderer');
      fireEvent.click(valueCell);

      expect(onValueClick).toHaveBeenCalledWith(
        expect.any(Object),
        'customPropertyName',
        'Some Value'
      );
    });

    it('should work with different onValueClick callbacks', () => {
      const callback1 = jest.fn();
      const callback2 = jest.fn();

      const renderer1 = createValueCellRenderer(callback1);
      const renderer2 = createValueCellRenderer(callback2);

      const params = {
        value: 'Test',
        data: { propertyName: 'prop' },
      };

      const Component1 = renderer1(params) as React.ReactElement;
      const Component2 = renderer2(params) as React.ReactElement;

      const { unmount: unmount1 } = render(Component1);
      fireEvent.click(screen.getByTestId('value-cell-renderer'));
      expect(callback1).toHaveBeenCalled();
      expect(callback2).not.toHaveBeenCalled();
      unmount1();

      render(Component2);
      fireEvent.click(screen.getByTestId('value-cell-renderer'));
      expect(callback2).toHaveBeenCalled();
    });
  });

  describe('createActionsCellRenderer', () => {
    it('should create an actions cell renderer function', () => {
      const onEditClick = jest.fn();
      const onDeleteClick = jest.fn();
      const renderer = createActionsCellRenderer(onEditClick, onDeleteClick);
      expect(typeof renderer).toBe('function');
    });

    it('should render ActionsCellRenderer with correct props', () => {
      const onEditClick = jest.fn();
      const onDeleteClick = jest.fn();
      const renderer = createActionsCellRenderer(onEditClick, onDeleteClick);
      const params = {
        data: {
          propertyName: 'testProperty',
          value: 'testValue',
        },
      };

      const RendererComponent = renderer(params) as React.ReactElement;
      render(RendererComponent);

      expect(screen.getByTestId('actions-cell-renderer')).toBeInTheDocument();
      expect(screen.getByTestId('edit-button')).toBeInTheDocument();
      expect(screen.getByTestId('delete-button')).toBeInTheDocument();
    });

    it('should call onEditClick when edit button is clicked', () => {
      const onEditClick = jest.fn();
      const onDeleteClick = jest.fn();
      const renderer = createActionsCellRenderer(onEditClick, onDeleteClick);
      const params = {
        data: {
          propertyName: 'testProperty',
          value: 'testValue',
        },
      };

      const RendererComponent = renderer(params) as React.ReactElement;
      render(RendererComponent);

      const editButton = screen.getByTestId('edit-button');
      fireEvent.click(editButton);

      expect(onEditClick).toHaveBeenCalledTimes(1);
      expect(onEditClick).toHaveBeenCalledWith(
        expect.any(Object),
        'testProperty',
        'testValue'
      );
      expect(onDeleteClick).not.toHaveBeenCalled();
    });

    it('should call onDeleteClick when delete button is clicked', () => {
      const onEditClick = jest.fn();
      const onDeleteClick = jest.fn();
      const renderer = createActionsCellRenderer(onEditClick, onDeleteClick);
      const params = {
        data: {
          propertyName: 'testProperty',
          value: 'testValue',
        },
      };

      const RendererComponent = renderer(params) as React.ReactElement;
      render(RendererComponent);

      const deleteButton = screen.getByTestId('delete-button');
      fireEvent.click(deleteButton);

      expect(onDeleteClick).toHaveBeenCalledTimes(1);
      expect(onDeleteClick).toHaveBeenCalledWith(
        expect.any(Object),
        'testProperty'
      );
      expect(onEditClick).not.toHaveBeenCalled();
    });

    it('should handle empty propertyName', () => {
      const onEditClick = jest.fn();
      const onDeleteClick = jest.fn();
      const renderer = createActionsCellRenderer(onEditClick, onDeleteClick);
      const params = {
        data: {
          propertyName: '',
          value: 'testValue',
        },
      };

      const RendererComponent = renderer(params) as React.ReactElement;
      render(RendererComponent);

      const deleteButton = screen.getByTestId('delete-button');
      fireEvent.click(deleteButton);

      expect(onDeleteClick).toHaveBeenCalledWith(expect.any(Object), '');
    });

    it('should handle empty value', () => {
      const onEditClick = jest.fn();
      const onDeleteClick = jest.fn();
      const renderer = createActionsCellRenderer(onEditClick, onDeleteClick);
      const params = {
        data: {
          propertyName: 'testProperty',
          value: '',
        },
      };

      const RendererComponent = renderer(params) as React.ReactElement;
      render(RendererComponent);

      const editButton = screen.getByTestId('edit-button');
      fireEvent.click(editButton);

      expect(onEditClick).toHaveBeenCalledWith(
        expect.any(Object),
        'testProperty',
        ''
      );
    });

    it('should handle undefined propertyName and value', () => {
      const onEditClick = jest.fn();
      const onDeleteClick = jest.fn();
      const renderer = createActionsCellRenderer(onEditClick, onDeleteClick);
      const params = {
        data: {
          propertyName: undefined,
          value: undefined,
        },
      };

      const RendererComponent = renderer(params) as React.ReactElement;
      render(RendererComponent);

      const editButton = screen.getByTestId('edit-button');
      const deleteButton = screen.getByTestId('delete-button');

      fireEvent.click(editButton);
      expect(onEditClick).toHaveBeenCalledWith(
        expect.any(Object),
        undefined,
        undefined
      );

      fireEvent.click(deleteButton);
      expect(onDeleteClick).toHaveBeenCalledWith(expect.any(Object), undefined);
    });

    it('should work with different callback functions', () => {
      const editCallback1 = jest.fn();
      const deleteCallback1 = jest.fn();
      const editCallback2 = jest.fn();
      const deleteCallback2 = jest.fn();

      const renderer1 = createActionsCellRenderer(editCallback1, deleteCallback1);
      const renderer2 = createActionsCellRenderer(editCallback2, deleteCallback2);

      const params = {
        data: {
          propertyName: 'prop',
          value: 'val',
        },
      };

      const Component1 = renderer1(params) as React.ReactElement;
      const { unmount } = render(Component1);

      fireEvent.click(screen.getByTestId('edit-button'));
      expect(editCallback1).toHaveBeenCalled();
      expect(editCallback2).not.toHaveBeenCalled();

      unmount();

      const Component2 = renderer2(params) as React.ReactElement;
      render(Component2);

      fireEvent.click(screen.getByTestId('delete-button'));
      expect(deleteCallback2).toHaveBeenCalled();
      expect(deleteCallback1).not.toHaveBeenCalled();
    });

    it('should pass all params.data properties correctly', () => {
      const onEditClick = jest.fn();
      const onDeleteClick = jest.fn();
      const renderer = createActionsCellRenderer(onEditClick, onDeleteClick);
      const params = {
        data: {
          propertyName: 'complexProperty',
          value: 'complexValue',
          extraField: 'shouldBeIgnored',
        },
      };

      const RendererComponent = renderer(params) as React.ReactElement;
      render(RendererComponent);

      fireEvent.click(screen.getByTestId('edit-button'));
      expect(onEditClick).toHaveBeenCalledWith(
        expect.any(Object),
        'complexProperty',
        'complexValue'
      );

      fireEvent.click(screen.getByTestId('delete-button'));
      expect(onDeleteClick).toHaveBeenCalledWith(
        expect.any(Object),
        'complexProperty'
      );
    });
  });

  describe('Integration tests', () => {
    it('should create all three renderers independently', () => {
      const propertyRenderer = createPropertyCellRenderer();
      const valueRenderer = createValueCellRenderer(jest.fn());
      const actionsRenderer = createActionsCellRenderer(jest.fn(), jest.fn());

      expect(typeof propertyRenderer).toBe('function');
      expect(typeof valueRenderer).toBe('function');
      expect(typeof actionsRenderer).toBe('function');
    });

    it('should create multiple instances without interference', () => {
      const renderer1 = createPropertyCellRenderer();
      const renderer2 = createPropertyCellRenderer();

      const params1 = { value: 'Value 1' };
      const params2 = { value: 'Value 2' };

      const Component1 = renderer1(params1) as React.ReactElement;
      const Component2 = renderer2(params2) as React.ReactElement;

      const { unmount } = render(Component1);
      expect(screen.getByText('Value 1')).toBeInTheDocument();
      unmount();

      render(Component2);
      expect(screen.getByText('Value 2')).toBeInTheDocument();
    });

    it('should handle all renderers with missing data gracefully', () => {
      const propertyRenderer = createPropertyCellRenderer();
      const valueRenderer = createValueCellRenderer(jest.fn());
      const actionsRenderer = createActionsCellRenderer(jest.fn(), jest.fn());

      const emptyParams = { value: null, data: {} };

      expect(() => {
        const Component1 = propertyRenderer({ value: null }) as React.ReactElement;
        render(Component1);
      }).not.toThrow();

      expect(() => {
        const Component2 = valueRenderer(emptyParams) as React.ReactElement;
        render(Component2);
      }).not.toThrow();

      expect(() => {
        const Component3 = actionsRenderer(emptyParams) as React.ReactElement;
        render(Component3);
      }).not.toThrow();
    });
  });
});
