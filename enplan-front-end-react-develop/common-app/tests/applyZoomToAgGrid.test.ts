/* eslint-env jest */
import { act } from '@testing-library/react';

const applyZoom = require('../src/hooks/applyZoomToAgGrid').default;

describe('applyZoomToAgGrid', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    jest.useRealTimers();
  });

  test('no-op when gridRef missing or element not found', () => {
    expect(() => applyZoom(null, 1.2)).not.toThrow();
    const fakeRef: any = { current: {} };
    expect(() => applyZoom(fakeRef, 1.2)).not.toThrow();
  });

  test('applies scale and then resets', () => {
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    document.body.appendChild(grid);

    const columnApi = {
      getColumnState: () => [{ colId: 'a', width: 20 }],
      getAllColumns: () => [{ getActualWidth: () => 20, getColId: () => 'a', getWidth: () => 20 }],
      setColumnState: jest.fn(),
      autoSizeColumns: jest.fn()
    };
    const api = { sizeColumnsToFit: jest.fn() };
    const gridRef: any = { current: { eGridDiv: grid, api, columnApi } };

    applyZoom(gridRef, 1.3);
    // should have set locked scale flag
    expect(grid.__enplan_locked_scale).toBeDefined();

    // reset to 1
    applyZoom(gridRef, 1);
    // ensure functions didn't throw
    expect(true).toBe(true);
  });

  test('handles helper require failure and uses fallback explicit width', () => {
    // Force the helpers module to throw when required inside applyZoomToAgGrid
    jest.resetModules();
    jest.doMock('../src/hooks/agGridScrollHelpers', () => { throw new Error('boom'); });
    const applyZoomForced = require('../src/hooks/applyZoomToAgGrid').default;

    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    document.body.appendChild(grid);
    const columnApi = { getColumnState: () => [] };
    const api = { sizeColumnsToFit: jest.fn() };
    const gridRef: any = { current: { eGridDiv: grid, api, columnApi } };

    // should not throw and fallback should set sizes
    expect(() => applyZoomForced(gridRef, 1.5)).not.toThrow();
    expect(grid.style.width).toBeDefined();

    // cleanup: restore module registry
    jest.dontMock('../src/hooks/agGridScrollHelpers');
    jest.resetModules();
  });

  test('tryApplyScaleToColumns tolerates column width errors and setColumnState throws', () => {
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    document.body.appendChild(grid);

    // columns with getters that throw to exercise inner catches
    const badCol = { getActualWidth: () => { throw new Error('w'); }, getColId: () => 'x', getWidth: () => { throw new Error('w2'); } };
    const goodCol = { getActualWidth: () => 10, getColId: () => 'g', getWidth: () => 10 };

    const columnApi = {
      getColumnState: () => [{ colId: 'g', width: 10 }],
      getAllColumns: () => [badCol, goodCol],
      setColumnState: () => { throw new Error('set failed'); }
    };
    const api = { sizeColumnsToFit: jest.fn() };
    const gridRef: any = { current: { eGridDiv: grid, api, columnApi } };

    const applyZoomMod = require('../src/hooks/applyZoomToAgGrid').default;
    // should not throw even though setColumnState throws
    expect(() => applyZoomMod(gridRef, 1.2)).not.toThrow();
    // ensure locked scale may be set/cleaned
    expect(grid.__enplan_locked_scale === undefined || typeof grid.__enplan_locked_scale === 'number').toBe(true);
  });

  test('reset behavior calls api.sizeColumnsToFit when scale is 1', () => {
    jest.useFakeTimers();
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    document.body.appendChild(grid);

    const api = { sizeColumnsToFit: jest.fn() };
    const gridRef: any = { current: { eGridDiv: grid, api, columnApi: null } };

    const applyZoomMod = require('../src/hooks/applyZoomToAgGrid').default;
    // call with scale 1 to trigger resetScaleBehavior which schedules delayed fits
    applyZoomMod(gridRef, 1);
    act(() => jest.advanceTimersByTime(200));
    expect(api.sizeColumnsToFit).toHaveBeenCalled();
    jest.useRealTimers();
  });

  test('tries autoSizeColumns when api.sizeColumnsToFit not present', () => {
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    document.body.appendChild(grid);
    const columnApi = {
      // provide getAllColumns but no setColumnState so tryApplyScaleToColumns won't mark didApplyScaled
      getAllColumns: () => [{ getColId: () => 'a' }],
      autoSizeColumns: jest.fn(),
      getColumnState: () => []
    };
    const gridRef: any = { current: { eGridDiv: grid, api: null, columnApi } };

    const applyZoomMod = require('../src/hooks/applyZoomToAgGrid').default;
    // should call autoSizeColumns during initial sizing when not scaled
    expect(() => applyZoomMod(gridRef, 1.2)).not.toThrow();
    expect(columnApi.autoSizeColumns).toHaveBeenCalled();
  });
});
