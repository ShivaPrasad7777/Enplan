// agGridScrollHelpers.js

// Remove internal AG Grid horizontal scroll elements if they exist
function removeInternalHorizontalScroll(gridEl) {
  try {
    const vp = gridEl?.querySelector?.('.ag-body-horizontal-scroll-viewport');
    if (vp) vp.parentElement?.removeChild(vp);
    else {
      const inner = gridEl?.querySelector?.('.ag-body-horizontal-scroll-container');
      if (inner) inner.parentElement?.removeChild(inner);
    }
  } catch (e) {}
}

// Clear sizing/styles and internal lock flags from the grid element
function clearExplicitStyles(gridEl) {
  try {
    const center = gridEl?.querySelector?.('.ag-center-cols-container');
    if (center?.style) center.style.minWidth = '';
    gridEl.style.minWidth = '';
    gridEl.style.width = '';
    gridEl.style.overflowX = '';
    gridEl.style.boxSizing = '';
    // Clear locked state flags
    delete gridEl.__enplan_locked_column_state;
    delete gridEl.__enplan_locked_scale;
    delete gridEl.__enplan_dimensions_locked;
    delete gridEl.__enplan_mutation_count;
  } catch (e) {}
}

// Apply  width/overflow styles to the grid and zoom-target wrapper
function applyExplicitStyles(gridEl, explicitWidth) {
  try {
    gridEl.style.minWidth = explicitWidth + 'px';
    gridEl.style.width = explicitWidth + 'px';
    gridEl.style.overflowX = 'auto';
    gridEl.style.boxSizing = 'border-box';
    const zt = document.querySelector?.('.zoom-target');
    if (zt?.style) zt.style.overflowX = 'auto';
  } catch (e) {}
}

// Apply styles and optionally call restoreFn
function scheduleReapply(gridEl, explicitWidth, restoreFn) {
  try {
    const delays = [50, 150];
    const prevIds = gridEl.__enplan_reapply_ids || [];
    for (const id of prevIds) try { clearTimeout(id); } catch (e) {}
    gridEl.__enplan_reapply_ids = [];
    for (const d of delays) {
      const id = window.setTimeout(() => {
        try {
          applyExplicitStyles(gridEl, explicitWidth);
          removeInternalHorizontalScroll(gridEl);
          if (typeof restoreFn === 'function') {
            try { restoreFn(); } catch (e) {}
          }
          // Mark dimensions as locked after initial application
          if (d === 150) {
            gridEl.__enplan_dimensions_locked = true;
          }
        } catch (e) {}
      }, d);
      gridEl.__enplan_reapply_ids.push(id);
    }
  } catch (e) {}
}

// Attach a MutationObserver to maintain styles and stop after a few mutations
function setupMutationObserver(gridEl, explicitWidth, restoreFn, api, columnApi) {
  try {
    if (gridEl.__enplan_zoom_observer) {
      // Disconnect existing observer before creating new one
      try { gridEl.__enplan_zoom_observer.disconnect(); } catch (e) {}
    }

    gridEl.__enplan_mutation_count = 0;
    const MAX_MUTATIONS = 5; // Limit mutations to prevent infinite loops

    // Mutation handler invoked by the observer to  styles and restore state
    function performMutationActions() {
      try {
        // Once dimensions are locked, only maintain scroll behavior
        if (gridEl.__enplan_dimensions_locked) {
          // Only check mutation count and disconnect if needed
          gridEl.__enplan_mutation_count = (gridEl.__enplan_mutation_count || 0) + 1;
          if (gridEl.__enplan_mutation_count >= MAX_MUTATIONS) {
            try {
              gridEl.__enplan_zoom_observer?.disconnect();
              gridEl.__enplan_zoom_observer = null;
            } catch (e) {}
          }
          return; // Don't reapply anything once locked
        }

        gridEl.__enplan_mutation_count = (gridEl.__enplan_mutation_count || 0) + 1;
        
        removeInternalHorizontalScroll(gridEl);
        applyExplicitStyles(gridEl, explicitWidth);
        
        // Only restore locked state if it exists
        if (typeof restoreFn === 'function') {
          try { restoreFn(); } catch (e) {}
        }

        // Disconnect after max mutations to prevent continuous reapplication
        if (gridEl.__enplan_mutation_count >= MAX_MUTATIONS) {
          try {
            gridEl.__enplan_zoom_observer?.disconnect();
            gridEl.__enplan_zoom_observer = null;
            gridEl.__enplan_dimensions_locked = true;
          } catch (e) {}
        }
      } catch (e) {}
    }

    const obs = new MutationObserver(performMutationActions);
    obs.observe(gridEl, { childList: true, subtree: true });
    gridEl.__enplan_zoom_observer = obs;
  } catch (e) {}
}

export { removeInternalHorizontalScroll, clearExplicitStyles, applyExplicitStyles, scheduleReapply, setupMutationObserver };
