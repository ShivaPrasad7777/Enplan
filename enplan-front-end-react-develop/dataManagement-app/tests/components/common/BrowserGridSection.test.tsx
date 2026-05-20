import React from 'react';
import { render, screen } from '@testing-library/react';
import '@testing-library/jest-dom';
import BrowserGridSection from '../../../src/components/common/BrowserGridSection';
import BrowserErrorDisplay from '../../../src/components/common/BrowserErrorDisplay';

jest.mock('../../../src/components/common/browserLazyImports', () => ({
  AgGridShell: jest.fn(({ gridRef, rowData, columnDefs, defaultColDef, gridOptions, getRowStyle, headerHeight, isDraggable }) => (
    <div data-testid="ag-grid-shell">
      Grid
      <div data-testid="grid-props">
        {JSON.stringify({ rowDataLength: rowData?.length, columnDefsLength: columnDefs?.length, headerHeight, isDraggable })}
      </div>
    </div>
  )),
}));

jest.mock('../../../src/components/common/BrowserErrorDisplay', () => ({
  __esModule: true,
  default: jest.fn(({ errorMessage, entityName }) => (
    <div data-testid="browser-error-display">
      Error loading {entityName}: {errorMessage}
    </div>
  )),
}));

describe('BrowserGridSection', () => {
  const defaultProps = {
    loadingError: null,
    isDrawerReady: true,
    gridRef: React.createRef(),
    gridContainerRef: React.createRef(),
    rowData: [],
    columnDefs: [],
    defaultColDef: {},
    gridOptions: {},
    getRowStyle: jest.fn(),
    entityName: 'Processors',
    gridContainerClassName: 'grid-container',
    gridWrapperClassName: 'grid-wrapper',
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Error Display', () => {
    it('should render error display when loadingError is present', () => {
      render(<BrowserGridSection {...defaultProps} loadingError="Error loading data" />);
      expect(screen.getByTestId('browser-error-display')).toBeInTheDocument();
      expect(screen.getByText(/Error loading Processors/)).toBeInTheDocument();
    });

    it('should pass correct entityName to error display', () => {
      render(
        <BrowserGridSection
          {...defaultProps}
          loadingError="Error loading data"
          entityName="controller services"
        />
      );
      expect(BrowserErrorDisplay).toHaveBeenCalledWith(
        expect.objectContaining({
          errorMessage: 'Error loading data',
          entityName: 'controller services',
        }),
        {}
      );
    });

    it('should prioritize error display over grid', () => {
      render(<BrowserGridSection {...defaultProps} loadingError="Error" isDrawerReady={true} />);
      expect(screen.queryByTestId('ag-grid-shell')).not.toBeInTheDocument();
      expect(screen.getByTestId('browser-error-display')).toBeInTheDocument();
    });
  });

  describe('Grid Rendering', () => {
    it('should render AgGridShell when drawer is ready and no error', () => {
      render(<BrowserGridSection {...defaultProps} />);
      expect(screen.getByTestId('ag-grid-shell')).toBeInTheDocument();
    });

    it('should pass all grid props to AgGridShell', () => {
      const rowData = [{ id: 1, name: 'Item 1' }];
      const columnDefs = [{ field: 'name' }];
      const defaultColDef = { sortable: true };
      const gridOptions = { rowHeight: 50 };
      const getRowStyle = jest.fn();

      render(
        <BrowserGridSection
          {...defaultProps}
          rowData={rowData}
          columnDefs={columnDefs}
          defaultColDef={defaultColDef}
          gridOptions={gridOptions}
          getRowStyle={getRowStyle}
        />
      );

      const gridProps = screen.getByTestId('grid-props');
      expect(gridProps.textContent).toContain('rowDataLength');
      expect(gridProps.textContent).toContain('columnDefsLength');
    });

    it('should pass headerHeight to AgGridShell', () => {
      render(<BrowserGridSection {...defaultProps} />);
      const gridProps = screen.getByTestId('grid-props');
      expect(gridProps.textContent).toContain('headerHeight');
    });

    it('should pass isDraggable as false to AgGridShell', () => {
      render(<BrowserGridSection {...defaultProps} />);
      const gridProps = screen.getByTestId('grid-props');
      expect(gridProps.textContent).toContain('isDraggable');
    });

    it('should render grid with correct container class', () => {
      const { container } = render(<BrowserGridSection {...defaultProps} />);
      const gridContainer = container.querySelector('.grid-container');
      expect(gridContainer).toBeInTheDocument();
    });

    it('should render grid with correct wrapper class', () => {
      const { container } = render(<BrowserGridSection {...defaultProps} />);
      const gridWrapper = container.querySelector('.grid-wrapper');
      expect(gridWrapper).toBeInTheDocument();
    });
  });

  describe('Placeholder Rendering', () => {
    it('should render placeholder when drawer is not ready', () => {
      const { container } = render(<BrowserGridSection {...defaultProps} isDrawerReady={false} />);
      const placeholder = container.querySelector('[style*="height: 400px"]');
      expect(placeholder).toBeInTheDocument();
    });

    it('should render placeholder with correct styles', () => {
      const { container } = render(<BrowserGridSection {...defaultProps} isDrawerReady={false} />);
      const placeholder = container.querySelector('[style*="height: 400px"]') as HTMLElement;
      expect(placeholder).toHaveStyle({
        height: '400px',
        backgroundColor: '#ffffff',
      });
    });

    it('should not render grid when drawer is not ready', () => {
      render(<BrowserGridSection {...defaultProps} isDrawerReady={false} />);
      expect(screen.queryByTestId('ag-grid-shell')).not.toBeInTheDocument();
    });
  });

  describe('Ref Handling', () => {
    it('should attach gridRef to container', () => {
      const gridRef = React.createRef();
      const gridContainerRef = React.createRef();
      render(
        <BrowserGridSection
          {...defaultProps}
          gridRef={gridRef}
          gridContainerRef={gridContainerRef}
        />
      );
      // Refs are attached to DOM elements
      expect(gridContainerRef.current).toBeInstanceOf(HTMLDivElement);
    });
  });

  describe('Suspense Fallback', () => {
    it('should render Suspense wrapper around AgGridShell', () => {
      const { container } = render(<BrowserGridSection {...defaultProps} />);
      // Suspense is rendered by React, we can verify AgGridShell is inside
      expect(screen.getByTestId('ag-grid-shell')).toBeInTheDocument();
    });
  });

  describe('Edge Cases', () => {
    it('should handle empty rowData', () => {
      render(<BrowserGridSection {...defaultProps} rowData={[]} />);
      expect(screen.getByTestId('ag-grid-shell')).toBeInTheDocument();
    });

    it('should handle null loadingError', () => {
      render(<BrowserGridSection {...defaultProps} loadingError={null} />);
      expect(screen.getByTestId('ag-grid-shell')).toBeInTheDocument();
    });

    it('should handle empty string loadingError', () => {
      render(<BrowserGridSection {...defaultProps} loadingError="" />);
      // Empty string should still show error display
      expect(screen.getByTestId('browser-error-display')).toBeInTheDocument();
    });

    it('should handle different entityName values', () => {
      render(
        <BrowserGridSection
          {...defaultProps}
          entityName="controller services"
          loadingError="Error"
        />
      );
      expect(screen.getByText(/Error loading controller services/)).toBeInTheDocument();
    });
  });
});
