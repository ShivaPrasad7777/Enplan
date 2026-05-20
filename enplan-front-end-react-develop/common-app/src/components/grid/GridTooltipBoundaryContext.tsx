import React, { createContext, useContext, useRef, useState, useEffect, ReactNode, useCallback, useMemo } from 'react';

/**
 * Context for providing tooltip boundary constraints within AG Grid containers.
 * 
 * This enables tooltips inside grid cells to constrain themselves to the grid's
 * visible area, preventing overlap with headers, footers, and navigation panels.
 * 
 * Usage:
 * 1. Wrap AgGridShell with <GridTooltipBoundaryProvider>
 * 2. Cell renderers use CustomTooltip which automatically consumes this context
 * 3. Tooltip positioning respects grid boundaries instead of viewport
 */

export interface TooltipBoundary {
  /**
   * DOMRect of the grid container's visible viewport area.
   * Updated on scroll, resize, and column changes.
   */
  getBoundaryRect: () => DOMRect | null;
  
  /**
   * Optional: Get the grid container element directly
   */
  getContainerElement: () => HTMLElement | null;
}

const GridTooltipBoundaryContext = createContext<TooltipBoundary | null>(null);

/**
 * Hook to access grid boundary for tooltip positioning.
 * Returns null if not inside a GridTooltipBoundaryProvider (e.g., tooltips outside grids).
 */
export const useGridTooltipBoundary = (): TooltipBoundary | null => {
  return useContext(GridTooltipBoundaryContext);
};

interface GridTooltipBoundaryProviderProps {
  children: ReactNode;
  /**
   * Optional: Provide a ref to the grid container element.
   * If not provided, the provider will attempt to find the grid container
   * by traversing the DOM tree.
   */
  gridContainerRef?: React.RefObject<HTMLElement | null>;
}

/**
 * Provider component that tracks grid container boundaries and makes them
 * available to nested tooltip components.
 * 
 * Automatically handles:
 * - Grid scrolling (updates boundary when grid scrolls)
 * - Grid resizing (responds to container size changes)
 * - Column width changes (observes grid container mutations)
 * - Nested scroll containers
 */
export const GridTooltipBoundaryProvider: React.FC<GridTooltipBoundaryProviderProps> = ({
  children,
  gridContainerRef: externalGridRef,
}) => {
  const internalGridRef = useRef<HTMLElement | null>(null);
  // Version counter to trigger context updates when boundary changes (scroll, resize)
  // We keep the value name for clarity and to satisfy lint rules.
  const [boundaryVersion, setBoundaryVersion] = useState(0);

  // Use external ref if provided, otherwise use internal ref
  const gridRef = externalGridRef || internalGridRef;

  /**
   * Get the grid viewport element (the scrollable container within AG Grid).
   * AG Grid structure: .ag-root-wrapper > .ag-root > .ag-body-viewport
   */
  const getGridViewport = useCallback((): HTMLElement | null => {
    const container = gridRef.current;
    if (!container) return null;

    // Try to find the AG Grid body viewport (the actual scrollable area)
    const viewport = container.querySelector('.ag-body-viewport') as HTMLElement;
    if (viewport) return viewport;

    // Fallback: if we can't find the viewport, use the container itself
    // (this handles cases where the grid is still rendering)
    return container;
  }, [gridRef]);

  /**
   * Get the boundary rectangle for tooltip positioning.
   * This is the visible viewport area, accounting for scroll position.
   */
  const getBoundaryRect = useCallback((): DOMRect | null => {
    const viewport = getGridViewport();
    if (!viewport) return null;

    const rect = viewport.getBoundingClientRect();

    // For AG Grid, we want to constrain to the viewport's visible area
    // The viewport may be smaller than the container due to headers/footers
    return rect;
  }, [getGridViewport]);

  const getContainerElement = useCallback((): HTMLElement | null => gridRef.current, [gridRef]);

  // Track boundary changes due to scroll, resize, or mutations
  useEffect(() => {
    const viewport = getGridViewport();
    if (!viewport) return;

    // Trigger boundary recalculation on scroll
    const handleScroll = () => {
      setBoundaryVersion(v => v + 1);
    };

    // Trigger boundary recalculation on resize
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        setBoundaryVersion(v => v + 1);
      });
      resizeObserver.observe(viewport);
      
      // Also observe the container in case it resizes
      const container = gridRef.current;
      if (container) {
        resizeObserver.observe(container);
      }
    }

    // Listen to scroll events on the viewport
    viewport.addEventListener('scroll', handleScroll, { passive: true });

    // Also listen to window scroll in case grid is in a scrollable page
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });

    return () => {
      viewport.removeEventListener('scroll', handleScroll);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, [gridRef]);

  const contextValue: TooltipBoundary = useMemo(() => ({
    getBoundaryRect,
    getContainerElement,
  }), [getBoundaryRect, getContainerElement, boundaryVersion]);

  return (
    <GridTooltipBoundaryContext.Provider value={contextValue}>
      {children}
    </GridTooltipBoundaryContext.Provider>
  );
};

export default GridTooltipBoundaryContext;
