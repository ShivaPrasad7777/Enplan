// Helper to access AG Grid column API from gridRef
function getColumnApi(gridRef) {
  try {
    return gridRef?.current?.columnApi || gridRef?.current?.api?.columnApi || null;
  } catch (e) {
    return null;
  }
}

/**
 * Resolve the DOM element used as the AG Grid container.
 * Accepts either a `ref.current.eGridDiv` or falls back to
 * `document.querySelector('.enplan-ag-grid')` when available.
 *
 * Returns `null` if the candidate is not an HTMLElement or access throws.
 */
function getGridElement(gridRef) {
  try {
    const candidate = gridRef?.current?.eGridDiv || (typeof document !== 'undefined' ? document.querySelector('.enplan-ag-grid') : null);
    if (!candidate || !(candidate instanceof HTMLElement)) return null;
    return candidate;
  } catch (e) {
    return null;
  }
}

/**
 * Determine whether the provided grid element is inside a master list
 * container. Master grids use the `.zoom-target` ancestor to indicate
 * special sizing behaviour and therefore only those should be handled
 * by the fixed-zoom logic.
 */
function isMasterGrid(gridEl) {
  return Boolean(gridEl?.closest?.('.zoom-target'));
}

/**
 * Capture and memoize the original column state for the grid element.
 *
 * - If a previously captured `__enplan_original_column_state` exists and
 *   has entries it is returned immediately.
 * - Otherwise, when a valid `columnApi.getColumnState` is available it
 *   will be called and the important fields (`colId`, `width`) are
 *   normalized and stored on the DOM element for later restoration.
 *
 * The function is defensive and returns an empty array on error.
 */
function captureOriginalState(gridEl, columnApi) {
  try {
    let orig = gridEl.__enplan_original_column_state || [];
    if (Array.isArray(orig) && orig.length) return orig;
    if (columnApi && typeof columnApi.getColumnState === 'function') {
      const state = columnApi.getColumnState();
      orig = Array.isArray(state) ? state.map(c => ({ colId: c.colId, width: Number(c.width) || 0 })) : [];
      gridEl.__enplan_original_column_state = orig;
    }
    return orig || [];
  } catch (e) {
    return gridEl.__enplan_original_column_state || [];
  }
}

/**
 * Sum the widths of all columns returned by `columnApi.getAllColumns()`.
 * Supports multiple width accessors (`getActualWidth`, `actualWidth`,
 * `getWidth`) for maximum compatibility across AG Grid versions.
 *
 * Returns `0` on any error or if no columns are available.
 */
function sumColumnWidths(columnApi) {
  try {
    if (!columnApi || typeof columnApi.getAllColumns !== 'function') return 0;
    const cols = columnApi.getAllColumns?.() ?? [];
    let total = 0;
    for (const c of cols) {
      const w = Number(c?.getActualWidth?.() ?? c?.actualWidth ?? c?.getWidth?.() ?? 0) || 0;
      total += w;
    }
    return total;
  } catch (e) {
    return 0;
  }
}

export default function applyFixedZoomToAggrid(gridRef, scale) {
  // Master-list-only sizing helper adapted from applyZoomToAgGrid.
  const gridEl = getGridElement(gridRef);
  if (!gridEl) return;
  if (!isMasterGrid(gridEl)) return;

  const columnApi = getColumnApi(gridRef);
  const api = gridRef?.current?.api || null;

  // helper: load shared helpers at runtime
  function loadHelpers() {
    // eslint-disable-next-line global-require
    const h = require('./agGridScrollHelpers');
    return h || {};
  }

  function cleanupScale(clearExplicitStyles, removeInternalHorizontalScroll) {
    try {
      const existing = gridEl.__enplan_reapply_ids;
      if (Array.isArray(existing)) for (const id of existing) try { clearTimeout(id); } catch (e) { console.log(e); }
      gridEl.__enplan_reapply_ids = [];
    } catch (e) { console.log(e); }
      try { clearExplicitStyles(gridEl); } catch (e) { console.log(e); }
      try { removeInternalHorizontalScroll(gridEl); } catch (e) { console.log(e); }
      try { gridEl.__enplan_zoom_observer?.disconnect?.(); gridEl.__enplan_zoom_observer = null; } catch (e) { console.log(e); }
      try { const zt = typeof document !== 'undefined' ? document.querySelector('.zoom-target') : null; if (zt?.style) zt.style.overflowX = ''; } catch (e) { console.log(e); }
  }

  try {
    const { applyExplicitStyles, scheduleReapply, setupMutationObserver, clearExplicitStyles, removeInternalHorizontalScroll } = loadHelpers();

    if (!scale || scale === 1) {
      cleanupScale(clearExplicitStyles, removeInternalHorizontalScroll);
      return;
    }

    // Check if dimensions are already locked for this scale - prevent reapplication
    if (gridEl.__enplan_dimensions_locked && gridEl.__enplan_locked_scale === scale) {
      return; // Already locked at this scale, do nothing
    }

    // capture original column state ONCE before any zoom is applied
    const orig = captureOriginalState(gridEl, columnApi) || [];
    const columnsTotal = sumColumnWidths(columnApi) || 0;

    // DOM fallback: compute explicit width based on measured sizes
    const clientW = gridEl.clientWidth || 0;
    const scrollW = gridEl.scrollWidth || 0;
    const scaledClient = Math.round(clientW * (scale || 1));
    const scaledScroll = Math.round(scrollW * (scale || 1));
    const explicitWidth = Math.max(columnsTotal || 0, scaledClient, scaledScroll, 1);

    // Store locked state on grid element
    gridEl.__enplan_locked_column_state = orig;
    gridEl.__enplan_locked_scale = scale;
    gridEl.__enplan_dimensions_locked = false; // Will be set to true after initial setup

    applyExplicitStyles(gridEl, explicitWidth);

    // Restore function to lock to original widths (not scaled)
    const restoreFn = () => {
      try {
        if (typeof columnApi?.setColumnState === 'function' && orig?.length) {
          try { 
            columnApi.setColumnState(orig.map(o => ({ colId: o.colId, width: o.width }))); 
          } catch (e) { console.log(e); }
        }
      } catch (e) { console.log(e); }
    };

    // Apply once immediately
    try { restoreFn(); } catch (e) { console.log(e); }
    
    // Schedule limited reapplies (only 2 times - at 50ms and 150ms)
    scheduleReapply(gridEl, explicitWidth, restoreFn);
    
    // Setup mutation observer with auto-disconnect after 5 mutations
    setupMutationObserver(gridEl, explicitWidth, restoreFn, api, columnApi);
  } catch (e) {
    // best-effort only
  }
}
