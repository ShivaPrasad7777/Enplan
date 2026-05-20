/* eslint-env jest */
import { act } from '@testing-library/react';

// Import the module under test. We `require` to allow jest module mocks
// and resetModules() behavior within individual tests.
const applyFixed = require('../src/hooks/applyFixedZoomToAggrid').default;

/**
 * Test suite for applyFixedZoomToAggrid
 *
 * The tests are intentionally defensive and exercise error paths so the
 * runtime helpers remain robust when used with partial DOM shapes or
 * mocked column/api objects.
 */
describe('applyFixedZoomToAggrid', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    jest.useRealTimers();
  });

  // Ensures the helper returns early when no ref or when the element is
  // not nested inside a `.zoom-target` master wrapper.
  test('no-op when gridRef missing or not master grid', () => {
    expect(() => applyFixed(null, 2)).not.toThrow();
    const fakeRef: any = { current: { eGridDiv: document.createElement('div') } };
    // not inside zoom-target -> not master grid
    expect(() => applyFixed(fakeRef, 2)).not.toThrow();
  });

  // Verifies that applying a scale stores locked state and that passing
  // `scale=1` triggers cleanup logic which clears the locked scale.
  test('applies and cleans up on master grid element', () => {
    const zt = document.createElement('div');
    zt.className = 'zoom-target';
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    zt.appendChild(grid);
    document.body.appendChild(zt);

    const columnApi = {
      getColumnState: () => [{ colId: 'c', width: 10 }],
      getAllColumns: () => [{ getActualWidth: () => 10, getColId: () => 'c', getWidth: () => 10 }],
      setColumnState: jest.fn()
    };
    const api = { sizeColumnsToFit: jest.fn() };
    const gridRef: any = { current: { eGridDiv: grid, api, columnApi } };

    applyFixed(gridRef, 2);
    expect(grid.__enplan_locked_scale).toBe(2);

    // cleanup when scale 1
    applyFixed(gridRef, 1);
    expect(grid.__enplan_locked_scale === undefined || grid.__enplan_locked_scale === 1).toBe(true);
  });

  // Ensure robustness when `columnApi.getColumnState` throws; the helper
  // should not propagate the exception.
  test('handles getColumnState throwing during captureOriginalState', () => {
    const zt = document.createElement('div');
    zt.className = 'zoom-target';
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    zt.appendChild(grid);
    document.body.appendChild(zt);

    const columnApi = {
      getColumnState: () => { throw new Error('boom'); },
      getAllColumns: () => []
    };
    const api = { sizeColumnsToFit: jest.fn() };
    const gridRef: any = { current: { eGridDiv: grid, api, columnApi } };

    // should not throw even if getColumnState throws
    expect(() => applyFixed(gridRef, 2)).not.toThrow();
  });

  // Simulate a ref whose `current.eGridDiv` getter throws to ensure we
  // safely return early instead of bubbling errors.
  test('getGridElement catch path when eGridDiv access throws', () => {
    const throwingRef: any = {};
    Object.defineProperty(throwingRef, 'current', {
      get() { return { get eGridDiv() { throw new Error('boom'); } }; }
    });
    // should not throw and should return early
    expect(() => applyFixed(throwingRef, 2)).not.toThrow();
  });

  // Simulate property accessors that throw when reading columnApi to
  // validate the defensive getColumnApi implementation.
  test('getColumnApi catch path when columnApi access throws', () => {
    const zt = document.createElement('div');
    zt.className = 'zoom-target';
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    zt.appendChild(grid);
    document.body.appendChild(zt);

    const columnApi = {};
    Object.defineProperty(columnApi, 'columnApi', { get() { throw new Error('boom'); } });
    const gridRef: any = { current: { eGridDiv: grid, api: {}, columnApi } };

    // should not throw even if columnApi access throws
    expect(() => applyFixed(gridRef, 2)).not.toThrow();
  });

  // Ensure cleanupScale tolerates helper functions throwing during
  // cleanup and still completes without throwing.
  test('cleanupScale tolerates helper functions throwing', () => {
    jest.resetModules();
    const mockHelpers = {
      applyExplicitStyles: jest.fn(),
      scheduleReapply: jest.fn(),
      setupMutationObserver: jest.fn(),
      clearExplicitStyles: () => { throw new Error('clear-fail'); },
      removeInternalHorizontalScroll: () => { throw new Error('remove-fail'); }
    };
    jest.doMock('../src/hooks/agGridScrollHelpers', () => mockHelpers);
    const applyFixedLocal = require('../src/hooks/applyFixedZoomToAggrid').default;

    const zt = document.createElement('div');
    zt.className = 'zoom-target';
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    // seed reapply ids so cleanupScale iterates them
    grid.__enplan_reapply_ids = [1, 2];
    zt.appendChild(grid);
    document.body.appendChild(zt);

    const columnApi = { getColumnState: () => [] };
    const api = { sizeColumnsToFit: jest.fn() };
    const gridRef: any = { current: { eGridDiv: grid, api, columnApi } };

    expect(() => applyFixedLocal(gridRef, 1)).not.toThrow();

    jest.dontMock('../src/hooks/agGridScrollHelpers');
    jest.resetModules();
  });

  // If dimensions are already marked locked at the requested scale the
  // function should do nothing.
  test('no-op when already locked at same scale', () => {
    const zt = document.createElement('div');
    zt.className = 'zoom-target';
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    zt.appendChild(grid);
    document.body.appendChild(zt);

    grid.__enplan_dimensions_locked = true;
    grid.__enplan_locked_scale = 2;

    const columnApi = { getColumnState: () => [] };
    const api = { sizeColumnsToFit: jest.fn() };
    const gridRef: any = { current: { eGridDiv: grid, api, columnApi } };
    expect(() => applyFixed(gridRef, 2)).not.toThrow();
  });

  // If `require('./agGridScrollHelpers')` itself throws, the helper
  // should handle the error and continue gracefully (best-effort).
  test('handles helpers require throwing gracefully', () => {
    jest.resetModules();
    jest.doMock('../src/hooks/agGridScrollHelpers', () => { throw new Error('boom'); });
    const applyFixedLocal = require('../src/hooks/applyFixedZoomToAggrid').default;

    const zt = document.createElement('div');
    zt.className = 'zoom-target';
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    zt.appendChild(grid);
    document.body.appendChild(zt);

    const columnApi = { getColumnState: () => [] };
    const api = { sizeColumnsToFit: jest.fn() };
    const gridRef: any = { current: { eGridDiv: grid, api, columnApi } };

    expect(() => applyFixedLocal(gridRef, 2)).not.toThrow();

    jest.dontMock('../src/hooks/agGridScrollHelpers');
    jest.resetModules();
  });

  // When an original column state exists, the restore function should
  // attempt to call `columnApi.setColumnState`.
  test('restoreFn calls columnApi.setColumnState when original exists', () => {
    const zt = document.createElement('div');
    zt.className = 'zoom-target';
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    zt.appendChild(grid);
    document.body.appendChild(zt);

    const orig = [{ colId: 'x', width: 5 }];
    const columnApi = {
      getColumnState: () => orig,
      getAllColumns: () => [{ getActualWidth: () => 5, getColId: () => 'x', getWidth: () => 5 }],
      setColumnState: jest.fn()
    };
    const api = { sizeColumnsToFit: jest.fn() };
    const gridRef: any = { current: { eGridDiv: grid, api, columnApi } };

    applyFixed(gridRef, 2);
    expect(columnApi.setColumnState).toHaveBeenCalled();
  });

  // Verify that an existing __enplan_original_column_state is used and
  // that cleanup clears out any __enplan_reapply_ids.
  test('uses existing original state and clears reapply ids on cleanup', () => {
    const zt = document.createElement('div');
    zt.className = 'zoom-target';
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    // seed original state so captureOriginalState returns early
    grid.__enplan_original_column_state = [{ colId: 'seed', width: 9 }];
    // seed reapply ids array to be cleared by cleanupScale when scale=1
    grid.__enplan_reapply_ids = [1, 2, 3];
    zt.appendChild(grid);
    document.body.appendChild(zt);

    const columnApi = { getColumnState: () => [{ colId: 'seed', width: 9 }], setColumnState: jest.fn() };
    const api = { sizeColumnsToFit: jest.fn() };
    const gridRef: any = { current: { eGridDiv: grid, api, columnApi } };

    // call with scale 2 to apply (should copy original to locked state)
    applyFixed(gridRef, 2);
    expect(grid.__enplan_locked_column_state).toBeTruthy();

    // now call with scale 1 to run cleanupScale and clear reapply ids
    applyFixed(gridRef, 1);
    expect(Array.isArray(grid.__enplan_reapply_ids)).toBe(true);
    expect(grid.__enplan_reapply_ids.length).toBe(0);
  });

  // Ensure that sumColumnWidths gracefully returns 0 if the column
  // enumeration function throws.
  test('sumColumnWidths returns 0 when getAllColumns throws', () => {
    const zt = document.createElement('div');
    zt.className = 'zoom-target';
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    zt.appendChild(grid);
    document.body.appendChild(zt);

    const columnApi = {
      getAllColumns: () => { throw new Error('boom'); },
      getColumnState: () => []
    };
    const api = { sizeColumnsToFit: jest.fn() };
    const gridRef: any = { current: { eGridDiv: grid, api, columnApi } };

    // should not throw even if getAllColumns throws (sumColumnWidths catches)
    expect(() => applyFixed(gridRef, 2)).not.toThrow();
  });

  // Verify cleanupScale calls into the helpers to clear styles and
  // disconnect any previously attached observer.
  test('cleanupScale calls helper clearExplicitStyles and disconnects observer', () => {
    jest.resetModules();
    const mockHelpers = {
      applyExplicitStyles: jest.fn(),
      scheduleReapply: jest.fn(),
      setupMutationObserver: jest.fn(),
      clearExplicitStyles: jest.fn(),
      removeInternalHorizontalScroll: jest.fn()
    };
    jest.doMock('../src/hooks/agGridScrollHelpers', () => mockHelpers);
    const applyFixedLocal = require('../src/hooks/applyFixedZoomToAggrid').default;

    const zt = document.createElement('div');
    zt.className = 'zoom-target';
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    // set up existing state to be cleaned
    grid.__enplan_reapply_ids = [1, 2];
    grid.__enplan_zoom_observer = { disconnect: jest.fn() } as any;
    zt.appendChild(grid);
    document.body.appendChild(zt);

    const columnApi = { getColumnState: () => [] };
    const api = { sizeColumnsToFit: jest.fn() };
    const gridRef: any = { current: { eGridDiv: grid, api, columnApi } };

    // calling with scale 1 should run cleanupScale and call clearExplicitStyles
    expect(() => applyFixedLocal(gridRef, 1)).not.toThrow();
    expect(mockHelpers.clearExplicitStyles).toHaveBeenCalled();

    jest.dontMock('../src/hooks/agGridScrollHelpers');
    jest.resetModules();
  });

  // Confirms explicit width computation uses scaled client/scroll values
  // and that the applyExplicitStyles helper is invoked with the
  // computed width.
  test('computes explicitWidth from scaled client/scroll and uses applyExplicitStyles', () => {
    jest.resetModules();
    const captured: any = { w: 0 };
    const mockHelpers = {
      applyExplicitStyles: (el: any, w: number) => { captured.w = w; },
      scheduleReapply: jest.fn(),
      setupMutationObserver: jest.fn(),
      clearExplicitStyles: jest.fn(),
      removeInternalHorizontalScroll: jest.fn()
    };
    jest.doMock('../src/hooks/agGridScrollHelpers', () => mockHelpers);
    const applyFixedLocal = require('../src/hooks/applyFixedZoomToAggrid').default;

    const zt = document.createElement('div');
    zt.className = 'zoom-target';
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    // set measured sizes
    Object.defineProperty(grid, 'clientWidth', { value: 50, configurable: true });
    Object.defineProperty(grid, 'scrollWidth', { value: 80, configurable: true });
    zt.appendChild(grid);
    document.body.appendChild(zt);

    const columnApi = {
      getColumnState: () => [],
      getAllColumns: () => [{ getActualWidth: () => 10 }]
    };
    const api = { sizeColumnsToFit: jest.fn() };
    const gridRef: any = { current: { eGridDiv: grid, api, columnApi } };

    // scale 2 => scaledClient=100 scaledScroll=160 so explicitWidth should be 160
    applyFixedLocal(gridRef, 2);
    expect(captured.w).toBeGreaterThanOrEqual(160);

    jest.dontMock('../src/hooks/agGridScrollHelpers');
    jest.resetModules();
  });

  // Verifies width summation supports multiple width accessors and that
  // restore errors are swallowed.
  test('sumColumnWidths uses different width getters and handles setColumnState throwing', () => {
    const zt = document.createElement('div');
    zt.className = 'zoom-target';
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    zt.appendChild(grid);
    document.body.appendChild(zt);

    const columns = [
      { getActualWidth: () => 7 },
      { actualWidth: 8 },
      { getWidth: () => 9 }
    ];

    const columnApi = {
      getColumnState: () => [{ colId: 'a', width: 1 }],
      getAllColumns: () => columns,
      setColumnState: () => { throw new Error('set-fail'); }
    };
    const api = { sizeColumnsToFit: jest.fn() };
    const gridRef: any = { current: { eGridDiv: grid, api, columnApi } };

    // Should not throw even if setColumnState throws during restore
    expect(() => applyFixed(gridRef, 2)).not.toThrow();
  });

  // Ensure non-HTMLElement eGridDiv objects are treated as absent and
  // the function exits gracefully.
  test('getGridElement returns null for non-HTMLElement eGridDiv and returns early', () => {
    const fakeRef: any = { current: { eGridDiv: {} } };
    // eGridDiv is not an HTMLElement, so function should exit gracefully
    expect(() => applyFixed(fakeRef, 2)).not.toThrow();
  });

  test('getColumnApi catch block when gridRef.current access throws', () => {
    const zt = document.createElement('div');
    zt.className = 'zoom-target';
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    zt.appendChild(grid);
    document.body.appendChild(zt);

    // Make columnApi property getter throw to trigger getColumnApi catch
    const badApi: any = {};
    Object.defineProperty(badApi, 'columnApi', {
      get() { throw new Error('columnApi-boom'); }
    });
    const throwingRef: any = { current: { eGridDiv: grid, api: badApi } };
    
    // getColumnApi will catch and return null, function should handle gracefully
    expect(() => applyFixed(throwingRef, 2)).not.toThrow();
  });

  test('cleanupScale outer try-catch when reading __enplan_reapply_ids throws', () => {
    jest.resetModules();
    const mockHelpers = {
      applyExplicitStyles: jest.fn(),
      scheduleReapply: jest.fn(),
      setupMutationObserver: jest.fn(),
      clearExplicitStyles: jest.fn(),
      removeInternalHorizontalScroll: jest.fn()
    };
    jest.doMock('../src/hooks/agGridScrollHelpers', () => mockHelpers);
    const applyFixedLocal = require('../src/hooks/applyFixedZoomToAggrid').default;

    const zt = document.createElement('div');
    zt.className = 'zoom-target';
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    // Make __enplan_reapply_ids accessor throw
    Object.defineProperty(grid, '__enplan_reapply_ids', {
      get() { throw new Error('reapply-fail'); }
    });
    zt.appendChild(grid);
    document.body.appendChild(zt);

    const columnApi = { getColumnState: () => [] };
    const api = { sizeColumnsToFit: jest.fn() };
    const gridRef: any = { current: { eGridDiv: grid, api, columnApi } };

    // calling with scale 1 should trigger cleanupScale and catch the error
    expect(() => applyFixedLocal(gridRef, 1)).not.toThrow();

    jest.dontMock('../src/hooks/agGridScrollHelpers');
    jest.resetModules();
  });

  test('restoreFn immediate call catch block when restoreFn throws', () => {
    const zt = document.createElement('div');
    zt.className = 'zoom-target';
    const grid = document.createElement('div');
    grid.className = 'enplan-ag-grid';
    zt.appendChild(grid);
    document.body.appendChild(zt);

    // Make setColumnState property access throw to trigger outer catch at line 120
    const columnApi: any = {
      getColumnState: () => [{ colId: 'y', width: 3 }],
      getAllColumns: () => []
    };
    Object.defineProperty(columnApi, 'setColumnState', {
      get() { throw new Error('typeof-setColumnState-fail'); }
    });
    
    const api = { sizeColumnsToFit: jest.fn() };
    const gridRef: any = { current: { eGridDiv: grid, api, columnApi } };

    // Should not throw even if typeof columnApi.setColumnState throws
    expect(() => applyFixed(gridRef, 2)).not.toThrow();
  });
});
