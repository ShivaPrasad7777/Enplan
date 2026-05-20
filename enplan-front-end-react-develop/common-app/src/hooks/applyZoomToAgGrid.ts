import type { RefObject } from 'react';

// Use `any` directly to avoid an extra alias
/**
 * Safely retrieve the AG Grid `columnApi` from a ref.
 * Returns `null` if the ref or nested properties are inaccessible or throw.
 * This defensive accessor avoids cross-frame or partial-ref exceptions
 * when called in test environments or during component unmount.
 */
function getColumnApi(gridRef: RefObject<any>) {
  try {
    return gridRef?.current?.columnApi || gridRef?.current?.api?.columnApi || null;
  } catch (e) {
    return null;
  }
}

// Helper: Clear pending reapply timeouts
/**
 * Clear any pending reapply timeouts stored on the element and reset the
 * reapply id list. Timeouts are wrapped in try/catch to be resilient
 * against partially-initialized elements in tests.
 */
function clearPendingTimeouts(gridEl: any) {
  try {
    const existing = gridEl.__enplan_reapply_ids;
    if (Array.isArray(existing)) existing.forEach(id => { try { clearTimeout(id); } catch (e) {} });
    gridEl.__enplan_reapply_ids = [];
  } catch (e) {}
}

// Helper: Clear explicit styles and scroll helpers
/**
 * Clear explicit inline styles and internal horizontal scroll elements
 * using the provided helper functions. Also clears overflow on the
 * `.zoom-target` ancestor when present.
 */
function clearExplicitStylesAndScroll(gridEl: any, helpers: any) {
  try {
    helpers.clearExplicitStyles?.(gridEl);
  } catch (e) {}
  try {
    helpers.removeInternalHorizontalScroll?.(gridEl);
  } catch (e) {}
  try {
    const zt = typeof document !== 'undefined' ? document.querySelector('.zoom-target') : null;
    if (zt?.style) zt.style.overflowX = '';
  } catch (e) {}
}

// Helper: Clear locked state flags
/**
 * Remove any locked state markers previously set on the grid element.
 * This resets the element to behave as if no explicit-zoom locking
 * had been applied.
 */
function clearLockedStateFlags(gridEl: any) {
  try { delete gridEl.__enplan_locked_column_state; } catch (e) {}
  try { delete gridEl.__enplan_locked_scale; } catch (e) {}
  try { gridEl.__enplan_dimensions_locked = false; } catch (e) {}
}

// Helper: Restore original column widths or fit
/**
 * Restore original (pre-zoom) column widths using a stored column state
 * if available. Falls back to calling `api.sizeColumnsToFit()` when
 * column state is not present or the columnApi does not support
 * `setColumnState`.
 */
function restoreOriginalColumnWidths(gridEl: any, columnApi: any, api: any) {
  try {
    const orig = gridEl.__enplan_original_column_state;
    if (orig && Array.isArray(orig) && orig.length && columnApi && typeof columnApi.setColumnState === 'function') {
      try { columnApi.setColumnState(orig.map((o: any) => ({ colId: o.colId, width: o.width }))); } catch (e) {}
    } else if (api && typeof api.sizeColumnsToFit === 'function') {
      try { api.sizeColumnsToFit(); } catch (e) {}
    }
  } catch (e) {}
}

// Helper: Schedule delayed sizeColumnsToFit calls
/**
 * Schedule a couple of delayed `sizeColumnsToFit` calls to ensure sizes
 * are corrected after React/AG Grid reflows. Timeouts are short and
 * best-effort (errors are swallowed).
 */
function scheduleDelayedSizeColumnsToFit(api: any) {
  try {
    if (api && typeof api.sizeColumnsToFit === 'function') {
      setTimeout(() => { try { api.sizeColumnsToFit(); } catch (e) {} }, 50);
      setTimeout(() => { try { api.sizeColumnsToFit(); } catch (e) {} }, 150);
    }
  } catch (e) {}
}

// Reset behavior when scale returns to 1
/**
 * Reset all zoom-related behavior on the grid element. This includes
 * clearing timeouts, removing explicit styles, clearing locked state
 * flags and attempting to restore original column widths.
 */
function resetScaleBehavior(gridEl: any, columnApi: any, api: any, helpers: any) {
  try {
    clearPendingTimeouts(gridEl);
    clearExplicitStylesAndScroll(gridEl, helpers);
    clearLockedStateFlags(gridEl);
    restoreOriginalColumnWidths(gridEl, columnApi, api);
    scheduleDelayedSizeColumnsToFit(api);
  } catch (e) {}
}

/**
 * Capture the current column state and store it as the "locked" state
 * on the grid element so it can be restored during reflows. The
 * function guards against missing APIs and errors.
 */
function captureAndStoreLockedState(gridEl: any, columnApi: any, scale: number) {
  try {
    if (columnApi && typeof columnApi.getColumnState === 'function') {
      const currentState = columnApi.getColumnState();
      if (Array.isArray(currentState) && currentState.length) {
        gridEl.__enplan_locked_column_state = currentState.map((c: any) => ({ colId: c.colId, width: Number(c.width) || 0 }));
        gridEl.__enplan_locked_scale = scale;
        gridEl.__enplan_dimensions_locked = false; // Will be set to true after initial setup
      }
    }
  } catch (e) {}
}

/**
 * Capture and memoize the original (pre-zoom) column state on the grid
 * element. This is used to fully restore the grid when the UI zoom
 * returns to 100%.
 */
function captureOriginalColumnState(gridEl: any, columnApi: any) {
  try {
    if (!gridEl.__enplan_original_column_state && columnApi && typeof columnApi.getColumnState === 'function') {
      const s = columnApi.getColumnState();
      if (Array.isArray(s) && s.length) {
        gridEl.__enplan_original_column_state = s.map((c: any) => ({ colId: c.colId, width: Number(c.width) || 0 }));
      }
    }
  } catch (e) {}
}

// Helper: compute explicit width from grid dimensions
/**
 * Compute the explicit width to apply based on the measured client and
 * scroll widths and the optionally scaled value. The explicit width is
 * the maximum of the computed scaled dimensions and the total column
 * width to ensure content fits and scrollbars appear as needed.
 */
function computeExplicitWidth(gridEl: any, columnsTotal: number, scale: number) {
  const clientW = gridEl.clientWidth || 0;
  const scrollW = gridEl.scrollWidth || 0;
  const scaledClient = Math.round(clientW * (scale || 1));
  const scaledScroll = Math.round(scrollW * (scale || 1));
  return Math.max(columnsTotal || 0, scaledClient, scaledScroll, 1);
}

// Helper: create restore function for locked column state
/**
 * Build and return a restore function that re-applies the locked column
 * widths using `columnApi.setColumnState`. The returned function is
 * defensive and swallows errors to avoid breaking the caller.
 */
function createRestoreFunction(gridEl: any, columnApi: any) {
  return () => {
    try {
      const lockedState = gridEl.__enplan_locked_column_state;
      if (lockedState && Array.isArray(lockedState) && lockedState.length && columnApi) {
        if (typeof columnApi.setColumnState === 'function') {
          try { columnApi.setColumnState(lockedState.map(c => ({ colId: c.colId, width: c.width }))); } catch (e) {}
        }
      }
    } catch (e) {}
  };
}

/**
 * Perform the scaled application flow:
 * - compute total column widths and explicit target width
 * - attempt to apply scaled widths via `columnApi`
 * - apply explicit inline styles and schedule reapplies
 * - attach a mutation observer to maintain styles during reflows
 *
 * Errors during the main flow fall back to applying a computed
 * explicit width without attempting to scale columns.
 */
function performScale(gridEl: any, columnApi: any, api: any, helpers: any, scale: number) {
  try {
    const { applyExplicitStyles, scheduleReapply, setupMutationObserver } = helpers;
    if (gridEl.__enplan_dimensions_locked && gridEl.__enplan_locked_scale === scale) return;

    const columnsTotal = computeColumnsTotal(columnApi);
    const didApplyScaled = tryApplyScaleToColumns(columnApi, scale);
    const explicitWidth = computeExplicitWidth(gridEl, columnsTotal, scale);

    captureAndStoreLockedState(gridEl, columnApi, scale);
    applyExplicitStyles(gridEl, explicitWidth);

    const restoreFn = createRestoreFunction(gridEl, columnApi);
    initialSizingWhenNotScaled(didApplyScaled, api, columnApi, gridEl);
    try { restoreFn(); } catch (e) {}
    scheduleReapply(gridEl, explicitWidth, restoreFn);
    setupMutationObserver(gridEl, explicitWidth, restoreFn, api, columnApi);
  } catch (e) {
    applyFallbackExplicitWidth(gridEl, scale);
  }
}

// Helper: Try to fit columns using available API
/**
 * Attempt to size columns using available APIs. Prefers `api.sizeColumnsToFit`
 * when present, and falls back to `columnApi.autoSizeColumns` where
 * available.
 */
function tryFitColumns(api: any, columnApi: any) {
  try {
    if (api && typeof api.sizeColumnsToFit === 'function') {
      try { api.sizeColumnsToFit(); } catch (e) {}
      return;
    }
    if (typeof columnApi?.autoSizeColumns === 'function') {
      try {
        const allCols = columnApi.getAllColumns?.() ?? [];
        const colIds = Array.isArray(allCols) ? allCols.map((c: any) => c.getColId?.() ?? c?.colId) : [];
        if (colIds.length) columnApi.autoSizeColumns(colIds);
      } catch (e) {}
    }
  } catch (e) {}
}

// Helper: Capture column state after sizing
/**
 * Capture the column state after sizing operations so the locked state
 * reflects actual measured widths.
 */
function captureStateAfterSizing(gridEl: any, columnApi: any) {
  try {
    if (columnApi && typeof columnApi.getColumnState === 'function') {
      const newState = columnApi.getColumnState();
      if (Array.isArray(newState) && newState.length) {
        gridEl.__enplan_locked_column_state = newState.map((c: any) => ({ colId: c.colId, width: Number(c.width) || 0 }));
      }
    }
  } catch (e) {}
}

/**
 * When no explicit column scaling was applied, attempt initial sizing
 * using the API and then capture the resulting state for later
 * restoration.
 */
function initialSizingWhenNotScaled(didApplyScaled: boolean, api: any, columnApi: any, gridEl: any) {
  if (didApplyScaled) return;
  try {
    tryFitColumns(api, columnApi);
    captureStateAfterSizing(gridEl, columnApi);
  } catch (e) {}
}

/**
 * Safely return the AG Grid `api` from a ref, returning `null` on error.
 */
function getApi(gridRef: RefObject<any>) {
  try {
    return gridRef?.current?.api || null;
  } catch (e) {
    return null;
  }
}

/**
 * Resolve the AG Grid DOM container from the provided `gridRef` or by
 * querying the document. Returns `null` when not available or on error.
 */
function getGridElement(gridRef: RefObject<any>) {
  try {
    return gridRef?.current?.eGridDiv || (typeof document !== 'undefined' ? document.querySelector('.enplan-ag-grid') : null) || null;
  } catch (e) {
    return null;
  }
}

/**
 * Compute the sum of column widths using multiple compatible accessors
 * for AG Grid column objects. Returns zero on error.
 */
function computeColumnsTotal(columnApi) {
  let columnsTotal = 0;
  try {
    if (!columnApi || typeof columnApi.getAllColumns !== 'function') return columnsTotal;
    const cols = columnApi.getAllColumns();
    if (!Array.isArray(cols) || !cols.length) return columnsTotal;
    for (const c of cols) {
      try {
        const w = Number(c?.getActualWidth?.() ?? c?.getWidth?.() ?? c?.actualWidth ?? 0) || 0;
        columnsTotal += w;
      } catch (e) {}
    }
  } catch (e) {}
  return columnsTotal;
}

/**
 * Attempt to apply scaled widths to columns via `columnApi.setColumnState`.
 * Returns true when scaling was applied, false otherwise.
 */
function tryApplyScaleToColumns(columnApi, scale) {
  let didApplyScaled = false;
  try {
    if (!columnApi || typeof columnApi.getAllColumns !== 'function' || !scale || scale === 1) return didApplyScaled;
    const cols = columnApi.getAllColumns();
    if (!Array.isArray(cols) || !cols.length) return didApplyScaled;
    const state = cols.map((c: any) => {
      try {
        const current = Number(c?.getActualWidth?.() ?? c?.getWidth?.() ?? c?.actualWidth ?? 0) || 0;
        const target = Math.max(1, Math.round(current * scale));
        return { colId: c?.getColId?.() ?? c?.colId, width: target };
      } catch (e) {
        return { colId: c?.getColId?.() ?? c?.colId, width: 1 };
      }
    });
    if (state.length && typeof columnApi.setColumnState === 'function') {
      try { columnApi.setColumnState(state); didApplyScaled = true; } catch (e) {}
    }
  } catch (e) {}
  return didApplyScaled;
}

/**
 * Apply a fallback explicit width when the primary scaling flow fails.
 * This ensures a horizontal scrollbar is shown when the visual content
 * exceeds the container width.
 */
function applyFallbackExplicitWidth(gridEl: any, scale: number) {
  try {
    const clientW = gridEl.clientWidth || 0;
    const scrollW = gridEl.scrollWidth || 0;
    const scaledClient = Math.round(clientW * (scale || 1));
    const scaledScroll = Math.round(scrollW * (scale || 1));
    const fallbackWidth = Math.max(scaledClient, scaledScroll, 1);
    gridEl.style.minWidth = fallbackWidth + 'px';
    gridEl.style.width = fallbackWidth + 'px';
    gridEl.style.overflowX = 'auto';
    gridEl.style.boxSizing = 'border-box';
  } catch (e) {}
}

/**
 * applyZoomToAgGrid
 * Entry point to apply a visual zoom to an AG Grid instance. The
 * function attempts a best-effort strategy:
 *  - Retrieve grid APIs via ref
 *  - Capture original column state once
 *  - Use helper implementations (applyExplicitStyles, scheduleReapply,
 *    setupMutationObserver) to maintain explicit widths and scroll
 *    behavior during reflows
 *  - Fall back to a computed explicit width on any unexpected errors
 *
 * The function is intentionally defensive and swallows exceptions from
 * optional grid APIs so it can be used safely in a wide range of
 * runtime/test environments.
 */
export default function applyZoomToAgGrid(gridRef: RefObject<any> | null, scale: number) {
  if (!gridRef) return;
  const columnApi = getColumnApi(gridRef);
  const api = getApi(gridRef);

  const candidate = getGridElement(gridRef);
  if (!(candidate instanceof HTMLElement)) return;
  const gridEl = candidate;

  // Capture original (pre-zoom) column state once so we can restore it on 100% zoom
  captureOriginalColumnState(gridEl, columnApi);

  try {
    // eslint-disable-next-line global-require
    const helpers = require('./agGridScrollHelpers');

    if (!scale || scale === 1) {
      resetScaleBehavior(gridEl, columnApi, api, helpers);
      return;
    }

    performScale(gridEl, columnApi, api, helpers, scale);
  } catch (e) {
    // Fallback: compute explicitWidth if not already computed
    applyFallbackExplicitWidth(gridEl, scale);
  }
}
