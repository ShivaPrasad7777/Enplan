/* eslint-env jest */
import { act } from '@testing-library/react';

const helpers = require('../src/hooks/agGridScrollHelpers.js');

describe('agGridScrollHelpers', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    jest.useRealTimers();
  });

  test('removeInternalHorizontalScroll removes viewport and container', () => {
    const grid = document.createElement('div');
    const vp = document.createElement('div');
    vp.className = 'ag-body-horizontal-scroll-viewport';
    grid.appendChild(vp);
    document.body.appendChild(grid);

    expect(grid.querySelector('.ag-body-horizontal-scroll-viewport')).toBeTruthy();
    helpers.removeInternalHorizontalScroll(grid);
    expect(grid.querySelector('.ag-body-horizontal-scroll-viewport')).toBeFalsy();

    const grid2 = document.createElement('div');
    const inner = document.createElement('div');
    inner.className = 'ag-body-horizontal-scroll-container';
    grid2.appendChild(inner);
    document.body.appendChild(grid2);
    helpers.removeInternalHorizontalScroll(grid2);
    expect(grid2.querySelector('.ag-body-horizontal-scroll-container')).toBeFalsy();
  });

  test('clearExplicitStyles clears styles and flags', () => {
    const grid = document.createElement('div');
    grid.style.minWidth = '10px';
    grid.style.width = '20px';
    grid.__enplan_locked_column_state = [1];
    grid.__enplan_locked_scale = 2;
    grid.__enplan_dimensions_locked = true;
    document.body.appendChild(grid);
    helpers.clearExplicitStyles(grid);
    expect(grid.style.minWidth).toBe('');
    expect(grid.__enplan_locked_column_state).toBeUndefined();
  });

  test('applyExplicitStyles sets sizes and touches zoom-target', () => {
    const grid = document.createElement('div');
    const zt = document.createElement('div');
    zt.className = 'zoom-target';
    document.body.appendChild(zt);
    document.body.appendChild(grid);
    helpers.applyExplicitStyles(grid, 123);
    expect(grid.style.minWidth).toBe('123px');
    expect(grid.style.width).toBe('123px');
    expect(zt.style.overflowX).toBe('auto');
  });

  test('scheduleReapply schedules timeouts and sets locked flag', () => {
    jest.useFakeTimers();
    const grid = document.createElement('div');
    document.body.appendChild(grid);
    const restore = jest.fn();
    helpers.scheduleReapply(grid, 50, restore);
    expect(Array.isArray(grid.__enplan_reapply_ids)).toBe(true);
    act(() => jest.advanceTimersByTime(200));
    expect(grid.__enplan_dimensions_locked).toBe(true);
    expect(restore).toHaveBeenCalled();
    jest.useRealTimers();
  });

  test('setupMutationObserver observes mutations and increments count', () => {
    jest.useFakeTimers();
    const grid = document.createElement('div');
    document.body.appendChild(grid);
    const restore = jest.fn();
    helpers.setupMutationObserver(grid, 10, restore, null, null);
    // make changes
    for (let i = 0; i < 3; i++) grid.appendChild(document.createElement('span'));
    act(() => jest.runOnlyPendingTimers());
    expect(typeof grid.__enplan_mutation_count).toBe('number');
    jest.useRealTimers();
  });

  test('setupMutationObserver disconnects after max mutations and locks dimensions', () => {
    const grid = document.createElement('div');
    document.body.appendChild(grid);
    const restore = jest.fn();

    // Mock MutationObserver to allow synchronous triggering of the callback
    const RealMO = (global as any).MutationObserver;
    try {
      (global as any).MutationObserver = class {
        cb: any;
        constructor(cb: any) { this.cb = cb; }
        observe() { /* no-op */ }
        disconnect() { /* no-op */ }
        trigger() { try { this.cb([], this); } catch (e) {console.log(e);} }
      } as any;

      helpers.setupMutationObserver(grid, 10, restore, null, null);
      const obs = grid.__enplan_zoom_observer;
      expect(obs).toBeTruthy();
      // trigger the mutation callback repeatedly to reach MAX_MUTATIONS
      for (let i = 0; i < 6; i++) {
        try { obs.trigger(); } catch (e) {console.error(e);}
      }
      expect(grid.__enplan_dimensions_locked).toBe(true);
      expect(grid.__enplan_zoom_observer === null || grid.__enplan_zoom_observer === undefined).toBe(true);
    } finally {
      (global as any).MutationObserver = RealMO;
    }
  });
});
