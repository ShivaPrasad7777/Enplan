// Custom hook to manage processor positioning with DETERMINISTIC layout
// REFACTOR: Removed all non-deterministic logic (localStorage, connection-based lanes, mutable refs)
// NEW APPROACH: Pure sorting by name+id → index-based grid positions
// AUTO-UPDATE: Added polling to refresh processor metrics in real-time
import { useState, useCallback, useEffect, useRef } from 'react';
import { AppDispatch } from '../store/configureStore';
import { loadProcessorsWhenReady, clearProcessorsWhenOutside, refreshProcessorMetrics } from './useLayoutProcessorsHelpers';

export interface Processor {
  isProcessor: boolean | undefined;
  processorType: string | undefined;
  bundleGroup: string | undefined;
  bundleArtifact: string | undefined;
  bundleVersion: string | undefined;
  taskTime: string | undefined;
  id: string;
  name: string;
  parameterContext: string;
  position: { x: number; y: number };
  runningCount: number;
  stoppedCount: number;
  invalidCount: number;
  disabledCount: number;
  activeRemotePortCount: number;
  inactiveRemotePortCount: number;
  queued: string;
  input: string;
  read: string;
  written: string;
  output: string;
  upToDateCount: number;
  locallyModifiedCount: number;
  staleCount: number;
  locallyModifiedAndStaleCount: number;
  syncFailureCount: number;
  // This field is not from NiFi API but is used to track the initial disabled state for UI purposes (e.g. to update toolbar state immediately after enable/disable action)
  initialDisabledState?: boolean;
  relationships?: Array<{
    name: string;
    description: string;
    autoTerminate: boolean;
    retry: boolean;
  }>;
  order?: number;
}

/**
 * DETERMINISTIC LAYOUT FUNCTIONS
 * ================================
 * These pure functions guarantee stable, repeatable positioning.
 * NO localStorage, NO connections, NO mutable state.
 */

/**
 * Sorts processors deterministically by intrinsic properties.
 * 
 * PRIMARY KEY: processor.position.x (horizontal NiFi position, ascending)
 * SECONDARY KEY: processor.id (tie-breaker)
 * 
 * GUARANTEE: Same processor set → same sort order → same positions
 * 
 * @param processors - Array of processors to sort
 * @returns Sorted array (original array is not mutated)
 */
const sortProcessorsDeterministic = (processors: Processor[]): Processor[] => {
  return [...processors].sort((a, b) => {
    // Primary: position.x comparison (horizontal order from NiFi canvas)
    // Treat missing/undefined as 0
    const xCompare = (a.position?.x || 0) - (b.position?.x || 0);
    if (xCompare !== 0) return xCompare;
    
    // Secondary: id (stable tie-breaker for same x position)
    return a.id.localeCompare(b.id);
  });
};

/**
 * Calculates grid position from sorted index.
 * 
 * PURE FUNCTION: index → {x, y, order}
 * NO side effects, NO external dependencies
 * 
 * Grid layout: 2 columns, fixed spacing
 * 
 * @param index - Zero-based index in sorted array
 * @returns Position object with x, y coordinates and order
 */
const calculateGridPosition = (index: number): { x: number; y: number; order: number } => {
  // Grid constants (matching current CSS Grid layout)
  const COLUMNS = 2;
  const CARD_WIDTH = 440;
  const CARD_HEIGHT = 220;
  const COL_GAP = 80;
  const ROW_GAP = 80;
  const START_X = 80;
  const START_Y = 80;
  
  const row = Math.floor(index / COLUMNS);
  const col = index % COLUMNS;
  
  return {
    x: START_X + col * (CARD_WIDTH + COL_GAP),
    y: START_Y + row * (CARD_HEIGHT + ROW_GAP),
    order: index
  };
};

/**
 * Applies deterministic layout to processors.
 * This is the ONLY function that determines processor positioning.
 * 
 * FLOW:
 * 1. Sort by name+id (deterministic)
 * 2. Calculate grid positions from index
 * 3. Return enriched processors with position+order
 * 
 * GUARANTEE: Same input → same output (always)
 * 
 * @param processors - Raw processors from API
 * @returns Processors with stable positions and order
 */
export const applyDeterministicLayout = (processors: Processor[]): Processor[] => {
  if (!processors || processors.length === 0) return [];
  
  // Step 1: Sort deterministically
  const sorted = sortProcessorsDeterministic(processors);
  
  // Step 2: Apply grid positions based on index
  return sorted.map((processor, index) => ({
    ...processor,
    ...calculateGridPosition(index)
  }));
};

/**
 * REFACTORED: Deterministic processor layout hook with AUTO-UPDATE
 * 
 * REMOVED:
 * - All localStorage operations (levels, order, positions)
 * - Kahn's algorithm / connection-based lanes
 * - Mutable refs (previousOrderRef)
 * - Complex merge/reposition logic
 * 
 * NEW APPROACH:
 * - Processors are sorted deterministically by name+id
 * - Positions calculated from index in sorted array
 * - Same processor set → same layout (always)
 * 
 * AUTO-UPDATE (NEW):
 * - Polls NiFi API every 3 seconds to refresh metrics
 * - Updates taskTime, bytes, runStatus without changing positions
 * - Stops polling cleanly on unmount or when leaving process group
 * 
 * @param dispatch - Redux dispatch
 * @param parentGroupId - Parent process group ID
 * @param loading - Loading state
 * @param isInsideProcessGroup - Whether inside a process group
 */
export const useLayoutProcessors = (
  dispatch: AppDispatch,
  parentGroupId: string,
  loading: boolean,
  isInsideProcessGroup: boolean,
  _connections: Array<{ sourceId: string; targetId: string }> // Kept for API compatibility, not used
) => {
  const [processors, setProcessors] = useState<Processor[]>([]);
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  /**
   * Sets processors with deterministic layout applied.
   * This is the ONLY way processor positions are set.
   */
  const setProcessorsWithDeterministicLayout = useCallback((
    processorList: Processor[] | ((prev: Processor[]) => Processor[])
  ) => {
    setProcessors(prev => {
      // Resolve function or direct value
      const nextItems = typeof processorList === 'function' ? processorList(prev) : processorList;
      
      // Apply deterministic layout (sort + grid positions)
      return applyDeterministicLayout(nextItems);
    });
  }, []);

  // Initial load: Fetch processors when inside a process group
  useEffect(() => {
    if (loading) return;
    
    if (isInsideProcessGroup && parentGroupId) {
      loadProcessorsWhenReady(dispatch, parentGroupId, setProcessorsWithDeterministicLayout);
    } else {
      clearProcessorsWhenOutside(setProcessorsWithDeterministicLayout);
    }
  }, [dispatch, parentGroupId, loading, isInsideProcessGroup, setProcessorsWithDeterministicLayout]);

  // AUTO-UPDATE: Polling effect to refresh processor metrics in real-time
  useEffect(() => {
    // Only poll when inside a process group and not loading
    if (!isInsideProcessGroup || !parentGroupId || loading) {
      // Clear any existing polling interval
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
      return;
    }

    // Polling configuration
    const POLLING_INTERVAL_MS = 3000; // 3 seconds (configurable)

    // Start polling for processor metric updates
    console.log(`[Auto-Update] Starting processor metrics polling (${POLLING_INTERVAL_MS}ms interval)`);
    
    pollingIntervalRef.current = setInterval(() => {
      refreshProcessorMetrics(dispatch, parentGroupId, setProcessorsWithDeterministicLayout);
    }, POLLING_INTERVAL_MS);

    // Cleanup: Stop polling when component unmounts or conditions change
    return () => {
      if (pollingIntervalRef.current) {
        console.log('[Auto-Update] Stopping processor metrics polling');
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    };
  }, [dispatch, parentGroupId, isInsideProcessGroup, loading, setProcessorsWithDeterministicLayout]);

  return {
    processors,
    setProcessorsWithReposition: setProcessorsWithDeterministicLayout, // Renamed internally, same API
    // repositionProcessorsSideBySide removed - no longer needed (layout is always deterministic)
  };
};

