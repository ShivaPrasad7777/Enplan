import '@testing-library/jest-dom';
import { act, render, screen } from '@testing-library/react';
import React from 'react';

// The component under test
import { PropertiesGridContainer } from '../../../../dataManagement-app/src/components/ProcessGroupBox/PropertiesGridContainer';

// Mock the lazy-loaded AgGridShell export so tests can render synchronously
jest.mock('../../../../dataManagement-app/src/components/common/browserLazyImports', () => {
  const React = require('react');
  return {
    AgGridShell: (props: any) => {
      const { rowData, getRowHeight, gridRef } = props;

      // Only set gridRef.current when it is null/undefined so tests can pre-populate it
      React.useEffect(() => {
        if (gridRef && typeof gridRef === 'object' && (gridRef.current == null)) {
          gridRef.current = {
            columnApi: {
              getColumn: (field: string) => ({
                getActualWidth: () => {
                  if (field === 'property') return 200;
                  if (field === 'value') return 120;
                  return 100;
                }
              })
            }
          };
        }
      }, [gridRef]);

      // If AG Grid would call getRowHeight, simulate that here so component's logic runs
      const children = (rowData || []).map((r: any, i: number) => {
        let h: any = 'no-height';
        try {
          if (typeof getRowHeight === 'function') {
            // Special markers allow tests to simulate edge cases without remocking modules
            if (r && r.property === '__MISSING__') {
              h = getRowHeight({});
            } else if (r && r.property === '__THROW__') {
              // Temporarily make document.createElement throw, component should catch and return 32
              const orig = document.createElement;
              (document as any).createElement = (() => { throw new Error('boom'); }) as any;
              try {
                h = getRowHeight({ data: r });
              } catch (e) {
                // mark error path and assert an error was produced
                h = 'err';
                expect(e).toBeDefined();
              } finally {
                (document as any).createElement = orig;
              }
            } else {
              h = getRowHeight({ data: r });
            }
          }
        } catch (e) {
          h = 'err';
          expect(e).toBeDefined();
        }
        return React.createElement('div', { key: i, 'data-row-index': i, 'data-row-height': String(h) }, r.property + '::' + r.value);
      });

      return React.createElement('div', { 'data-testid': 'mock-grid' }, children);
    }
  };
});

describe('PropertiesGridContainer', () => {
  afterEach(() => {
    jest.resetAllMocks();
    // clean up any leftover measurement elements in case tests fail
    const els = document.querySelectorAll('div[data-measure]');
    els.forEach(e => e.parentElement?.removeChild(e));
  });

  const makeState = () => ({ propertiesGridRef: { current: null } });

  test('renders AgGridShell fallback and creates measurement element to compute row height', () => {
    const state = makeState();
    const rowData = [
      { id: 1, property: 'Short prop', value: 'Short val', propertyName: 'p1' }
    ];

    render(
      React.createElement(PropertiesGridContainer, {
        state,
        propertiesRowData: rowData,
        propertiesColumnDefs: [],
        propertiesDefaultColDef: {},
        propertiesGridOptions: {}
      })
    );

    // The mocked grid should render
    const grid = screen.getByTestId('mock-grid');
    expect(grid).toBeInTheDocument();

    // Because our mock calls getRowHeight during render, it should have created rows with data-row-height attributes
    const row = grid.querySelector('[data-row-index="0"]');
    expect(row).toBeTruthy();
    expect(row?.getAttribute('data-row-height')).toMatch(/\d+/);

    // A measurement element should have been created by the component during getRowHeight calls
    const measure = Array.from(document.body.children).find((c: any) => c.style && c.style.left === '-9999px');
    expect(measure).toBeDefined();
  });

  test('getRowHeight falls back to defaults when columnApi is not present', () => {
    // Simulate the case where gridRef.current exists but has no columnApi to test fallback widths
    const stateWithNoApi = { propertiesGridRef: { current: {} } } as any;
    const longText = 'A'.repeat(400);
    const rowData = [ { id: 1, property: longText, value: longText, propertyName: 'p1' } ];

    render(
      React.createElement(PropertiesGridContainer, {
        state: stateWithNoApi,
        propertiesRowData: rowData,
        propertiesColumnDefs: [],
        propertiesDefaultColDef: {},
        propertiesGridOptions: {}
      })
    );

    // Our mock will still render mock-grid and call getRowHeight; confirm it produced a height
    const grid2 = screen.getByTestId('mock-grid');
    const row = grid2.querySelector('[data-row-index="0"]');
    expect(row).toBeTruthy();
    expect(row?.getAttribute('data-row-height')).toBeTruthy();

    // The measurement element should exist and have a numeric scrollHeight
    const measureEl = Array.from(document.body.children).find((c: any) => c.style && c.style.left === '-9999px');
    expect(measureEl).toBeDefined();
    expect(Number(measureEl.scrollHeight)).toBeGreaterThanOrEqual(0);
  });

  test('destroyMeasureElement cleanup on unmount removes measurement element', () => {
    const state = makeState();
    // Render once with row data so the mock calls getRowHeight and creates the measure element
    const { unmount } = render(
      React.createElement(PropertiesGridContainer, {
        state,
        propertiesRowData: [{ id: 1, property: 'x', value: 'y', propertyName: 'p' }],
        propertiesColumnDefs: [],
        propertiesDefaultColDef: {},
        propertiesGridOptions: {}
      })
    );

    // ensure measurement element exists
    const measureBefore = Array.from(document.body.children).find((c: any) => c.style && c.style.left === '-9999px');
    expect(measureBefore).toBeDefined();

    // Unmount and assert it's removed
    act(() => unmount());
    const measureAfter = Array.from(document.body.children).find((c: any) => c.style && c.style.left === '-9999px');
    expect(measureAfter).toBeUndefined();
  });

  test('handles missing params.data and returns minimum computed height (80)', () => {
    const state = makeState();
    render(
      React.createElement(PropertiesGridContainer, {
        state,
        // marker row triggers mock to call getRowHeight with an empty params object
        propertiesRowData: [{ id: 1, property: '__MISSING__', value: '', propertyName: 'p' }],
        propertiesColumnDefs: [],
        propertiesDefaultColDef: {},
        propertiesGridOptions: {}
      })
    );

    const grid = screen.getByTestId('mock-grid');
    expect(grid).toBeInTheDocument();
    expect(grid.querySelector('[data-row-index="0"]')?.getAttribute('data-row-height')).toBe('80');
  });

  test('returns 32 when measurement element creation throws (error path)', () => {
    const state = makeState();
    render(
      React.createElement(PropertiesGridContainer, {
        state,
        // marker row triggers mock to temporarily make document.createElement throw
        propertiesRowData: [{ id: 1, property: '__THROW__', value: 'v', propertyName: 'p' }],
        propertiesColumnDefs: [],
        propertiesDefaultColDef: {},
        propertiesGridOptions: {}
      })
    );

    const grid = screen.getByTestId('mock-grid');
    const row = grid.querySelector('[data-row-index="0"]');
    expect(row).toBeTruthy();
    expect(row?.getAttribute('data-row-height')).toBe('32');
  });

  test('uses minimum available width of 60px when column widths are small', () => {
    const state = { propertiesGridRef: { current: { columnApi: { getColumn: (f: string) => ({ getActualWidth: () => (f === 'property' ? 80 : 70) }) } } } } as any;

    render(
      React.createElement(PropertiesGridContainer, {
        state,
        propertiesRowData: [{ id: 1, property: 'short', value: 'val', propertyName: 'p' }],
        propertiesColumnDefs: [],
        propertiesDefaultColDef: {},
        propertiesGridOptions: {}
      })
    );

    // After render the measurement element will have been set to the value column width last
    const measureEl = Array.from(document.body.children).find((c: any) => c.style && c.style.left === '-9999px');
    expect(measureEl).toBeDefined();
    expect(measureEl.style.width).toBe('60px');
  });
});
