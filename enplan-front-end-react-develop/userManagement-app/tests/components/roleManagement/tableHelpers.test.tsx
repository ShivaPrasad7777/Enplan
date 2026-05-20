import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock AgGridShell used by TableWrapper so rendering is lightweight
jest.mock('commonApp/AgGridShell', () => ({
  __esModule: true,
  default: ({ rowData, columnDefs }: any) => (
    <div data-testid="mock-grid" data-rowcount={rowData?.length ?? 0} data-colcount={columnDefs?.length ?? 0} />
  )
}));

import {
  getDefaultColDef,
  getCommonGridOptions,
  getPlaceholderRowStyle,
  getClickableCellContainerStyles,
  getPlaceholderCellContainerStyles,
  createRowDataWithPlaceholders,
  ClickableBox,
  PlaceholderCell,
  getHideHorizontalScrollbarStyles,
  getTableWrapperStyles,
  TableWrapper
} from '../../../src/components/roleManagement/tableHelpers';

describe('tableHelpers', () => {
  test('getDefaultColDef returns expected defaults', () => {
    const def = getDefaultColDef();
    expect(def.sortable).toBe(false);
    expect(def.filter).toBe(false);
    expect(def.suppressHeaderClickSorting).toBe(true);
  });

  test('getCommonGridOptions returns configured object', () => {
    const icons = { foo: 'bar' } as any;
    const opts: any = getCommonGridOptions(icons);
    expect(opts.domLayout).toBe('normal');
    expect(opts.rowHeight).toBe(40);
    expect(opts.icons).toBe(icons);
    expect(opts.suppressRowVirtualisation).toBe(true);
  });

  test('getPlaceholderRowStyle returns style for placeholder', () => {
    const style = getPlaceholderRowStyle({ data: { isPlaceholder: true } });
    expect(style).toHaveProperty('opacity', 0.5);
    const empty = getPlaceholderRowStyle({ data: {} });
    expect(empty).toEqual({});
  });

  test('clickable and placeholder styles utilities', () => {
    const cs = getClickableCellContainerStyles('#fff');
    expect(cs).toHaveProperty('borderBottom');
    const ps = getPlaceholderCellContainerStyles();
    expect(ps.backgroundColor).toBe('#ffffff');
  });

  test('createRowDataWithPlaceholders creates placeholders when empty', () => {
    const rows: any[] = [];
    const result = createRowDataWithPlaceholders(rows, 3, 'scope');
    // When source empty, placeholders created and id prefixed with scope
    expect(result.length).toBe(3);
    expect(result[0].isPlaceholder).toBe(true);
    expect(result[0].id).toMatch(/^scope-placeholder-0$/);
  });

  test('createRowDataWithPlaceholders preserves provided rows', () => {
    const rows = [{ name: 'A' }, { name: 'B' }];
    const result = createRowDataWithPlaceholders(rows as any, 3, 's');
    expect(result.length).toBe(2);
    expect(result[0].id).toMatch(/^s-A$/);
  });

  test('ClickableBox blocks clicks from inputs and does not call onClick when target is inside button', () => {
    const onClick = jest.fn();
    render(
      <ClickableBox onClick={onClick} ariaLabel="clickable">
        <div>
          <input data-testid="inner-input" />
          <span data-testid="inner-span">hello</span>
        </div>
      </ClickableBox>
    );

    // Click on the span should NOT trigger because the ClickableBox is rendered
    // as a button and the handler ignores events where target.closest('button')
    // exists.
    fireEvent.click(screen.getByTestId('inner-span'));
    expect(onClick).toHaveBeenCalledTimes(0);

    // Click on the input should NOT trigger
    fireEvent.click(screen.getByTestId('inner-input'));
    expect(onClick).toHaveBeenCalledTimes(0);
  });

  test('PlaceholderCell renders children or text', () => {
    const { rerender } = render(<PlaceholderCell text="T">child</PlaceholderCell>);
    expect(screen.getByText('child')).toBeInTheDocument();
    rerender(<PlaceholderCell text="T" />);
    expect(screen.getByText('T')).toBeInTheDocument();
  });

  test('getHideHorizontalScrollbarStyles returns object keys', () => {
    const styles = getHideHorizontalScrollbarStyles();
    expect(styles['& .ag-body-horizontal-scroll']).toBeTruthy();
  });

  test('getTableWrapperStyles respects borders and sizing', () => {
    const styles = getTableWrapperStyles({ width: '200px', borderLeft: true, borderRight: true }, false, '100px');
    expect(styles.width).toBe('200px');
    expect(styles.height).toBe('100px');
  });

  test('TableWrapper renders mocked AgGridShell with row/col counts', () => {
    const gridRef = React.createRef();
    const rowData = [{ id: 'r1' }, { id: 'r2' }];
    const columnDefs = [{}, {}];

    render(
      <TableWrapper
        gridRef={gridRef}
        rowData={rowData}
        columnDefs={columnDefs}
        gridIcons={{}}
        tableHeight="50px"
        width="100px"
      />
    );

    const mockGrid = screen.getByTestId('mock-grid');
    expect(mockGrid).toBeInTheDocument();
    expect(mockGrid).toHaveAttribute('data-rowcount', '2');
    expect(mockGrid).toHaveAttribute('data-colcount', '2');
  });
});

export {};
