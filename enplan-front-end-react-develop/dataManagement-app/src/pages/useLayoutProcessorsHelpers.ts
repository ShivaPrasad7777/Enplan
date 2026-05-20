// Helper functions for processor loading with DETERMINISTIC layout
// REFACTOR: Removed mergeCanvasItemsStable dependency - layout is now purely deterministic
import { AppDispatch } from '../store/configureStore';
import { fetchFlowProcessGroups } from '../store/Actions/nifiActions';
import { mapProcessorsForDisplay } from '../utils/processorMapper';
import { mapProcessGroupsForDisplay } from '../utils/processGroupMapper';

/**
 * Load processors when conditions are met.
 * 
 * REFACTORED: No longer uses mergeCanvasItemsStable or localStorage.
 * Just fetches, maps, and returns raw processors.
 * Deterministic layout is applied by setProcessorsWithDeterministicLayout.
 * 
 * @param dispatch - Redux dispatch
 * @param parentGroupId - Parent process group ID
 * @param setProcessorsWithReposition - Setter that applies deterministic layout
 */
export const loadProcessorsWhenReady = async (
  dispatch: AppDispatch,
  parentGroupId: string,
  setProcessorsWithReposition: (processors: any[] | ((prev: any[]) => any[])) => void
) => {
  if (!parentGroupId) {
    return;
  }

  const dispatchFlow = async () => dispatch(fetchFlowProcessGroups({ parentGroupId, uiOnly: true }));
  
  const mapAndFilterProcessors = (payload: any): any[] => {
    const rawProcessors = payload?.processGroupFlow?.flow?.processors;
    const rawProcessGroups = payload?.processGroupFlow?.flow?.processGroups;
    
    const mappedProcessors = rawProcessors ? mapProcessorsForDisplay(rawProcessors) : [];
    const mappedProcessGroups = rawProcessGroups ? mapProcessGroupsForDisplay(rawProcessGroups) : [];
    
    // Combine both processors and child process groups
    return [...mappedProcessors, ...mappedProcessGroups] as any[];
  };

  try {
    const response = await dispatchFlow();
    if (!(response && typeof response === 'object' && 'payload' in response)) {
      setProcessorsWithReposition([]);
      return;
    }

    const payload = response.payload;
    const apiItems = mapAndFilterProcessors(payload);
    
    if (!apiItems || apiItems.length === 0) {
      setProcessorsWithReposition([]);
      return;
    }
    
    // REFACTORED: Just set the raw processors
    // Deterministic layout (sort + positions) is applied by setProcessorsWithDeterministicLayout
    setProcessorsWithReposition(apiItems);
    
  } catch (error) {
    console.error('Failed to load processors:', error);
    setProcessorsWithReposition([]);
  }
};

/**
 * Refresh processor metrics by polling NiFi API.
 * 
 * This is called periodically to update runtime metrics (taskTime, bytes, runStatus, etc.)
 * WITHOUT changing processor positions or layout.
 * 
 * IMPORTANT: This updates ONLY metric fields. Sort order (by name+id) is unaffected.
 * 
 * @param dispatch - Redux dispatch
 * @param parentGroupId - Parent process group ID
 * @param setProcessorsWithReposition - Setter that applies deterministic layout
 */
export const refreshProcessorMetrics = async (
  dispatch: AppDispatch,
  parentGroupId: string,
  setProcessorsWithReposition: (processors: any[] | ((prev: any[]) => any[])) => void
) => {
  if (!parentGroupId) {
    return;
  }

  try {
    const response = await dispatch(fetchFlowProcessGroups({ parentGroupId, uiOnly: true }));
    
    if (!(response && typeof response === 'object' && 'payload' in response)) {
      return; // Silent fail - don't clear existing data on error
    }

    const payload = response.payload as any;
    const rawProcessors = payload?.processGroupFlow?.flow?.processors;
    const rawProcessGroups = payload?.processGroupFlow?.flow?.processGroups;
    
    const mappedProcessors = rawProcessors ? mapProcessorsForDisplay(rawProcessors) : [];
    const mappedProcessGroups = rawProcessGroups ? mapProcessGroupsForDisplay(rawProcessGroups) : [];
    
    const allItems = [...mappedProcessors, ...mappedProcessGroups] as any[];
    
    if (allItems.length > 0) {
      // Update processor list with new metrics
      // Deterministic layout (sort by name+id) is applied automatically
      setProcessorsWithReposition(allItems);
    }
    
  } catch (error) {
    // Silent fail on polling errors - don't disrupt UI
    console.debug('Processor metrics refresh failed (will retry):', error);
  }
};

/**
 * Clear processors when not inside process group.
 * 
 * @param setProcessorsWithReposition - Setter that applies deterministic layout
 */
export const clearProcessorsWhenOutside = (
  setProcessorsWithReposition: (processors: any[] | ((prev: any[]) => any[])) => void
) => {
  setProcessorsWithReposition([]);
};