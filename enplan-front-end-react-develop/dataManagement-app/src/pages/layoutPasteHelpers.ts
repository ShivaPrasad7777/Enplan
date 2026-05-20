// Helper function for paste operation
import { AppDispatch } from '../store/configureStore';
import { nifiApiService } from '../api/nifi/nifiApiService';
import { loadProcessorsWhenReady } from './useLayoutProcessorsHelpers';
import { Processor } from './useLayoutProcessors';
import { fetchFlowProcessGroups } from '../store/Actions/nifiActions';

export interface PasteProcessGroupContext {
  copyResponse: unknown;
  parentGroupId: string | null;
  isInsideProcessGroup: boolean;
  dispatch: AppDispatch;
  setCopyResponse: (response: unknown) => void;
  setProcessGroups?: (groups: any[]) => void;
  processGroups?: any[];
  setProcessorsWithReposition?: (processors: Processor[] | ((prev: Processor[]) => Processor[])) => void;
}

/**
 * Handles process groups paste when setProcessGroups is available
 * Extracted to reduce cognitive complexity
 */
const handleProcessGroupsPaste = async (
  pasteResponse: any,
  pastePosition: { x: number; y: number },
  originalPosition: { x: number; y: number },
  setProcessGroups: (groups: any[]) => void,
  processGroups: any[],
  dispatch: AppDispatch,
  parentGroupId: string
) => {
  console.log('[PASTE] Adding pasted process group beside copied card (no server reload)');
  const pastedProcessGroup = extractProcessGroupFromPasteResponse(pasteResponse);
  
  if (!pastedProcessGroup) {
    console.warn('[PASTE] Could not extract process group from response, falling back to server reload');
    await dispatch(fetchFlowProcessGroups({
      parentGroupId: parentGroupId,
      uiOnly: true
    }));
    return;
  }

  // Override the pasted group's position to match our calculated position
  pastedProcessGroup.position = { x: pastePosition.x, y: pastePosition.y };
  console.log('[PASTE] Pasted card position set to:', pastePosition);
  
  const CARD_WIDTH = 280;
  const SPACING = 20;
  
  // Find the copied card in the array to insert right after it
  const copiedCardIndex = processGroups.findIndex(group => {
    const sameYLevel = Math.abs(group.position.y - originalPosition.y) < 50;
    const sameXPosition = Math.abs(group.position.x - originalPosition.x) < 10;
    return sameYLevel && sameXPosition;
  });
  
  console.log('[PASTE] Copied card index in array:', copiedCardIndex);
  console.log('[PASTE] Original position to match:', originalPosition);
  
  // Shift all cards after the copied card to the right
  const updatedGroups = processGroups.map((group, index) => {
    if (index > copiedCardIndex) {
      const sameYLevel = Math.abs(group.position.y - originalPosition.y) < 50;
      if (sameYLevel) {
        const newX = group.position.x + CARD_WIDTH + SPACING;
        console.log(`[PASTE] Shifting "${group.name}" from x=${group.position.x} to x=${newX}`);
        return { ...group, position: { ...group.position, x: newX } };
      }
    }
    return group;
  });
  
  // Insert pasted group right after the copied card
  const insertIndex = copiedCardIndex + 1;
  const finalGroups = [
    ...updatedGroups.slice(0, insertIndex),
    pastedProcessGroup,
    ...updatedGroups.slice(insertIndex)
  ];
  
  console.log('[PASTE] Insertion index (after copied card):', insertIndex);
  console.log('[PASTE] Final array order:', finalGroups.map(g => ({ name: g.name, x: g.position.x, y: g.position.y })));
  setProcessGroups(finalGroups);
  console.log('[PASTE] Successfully inserted pasted process group');
};

/**
 * Handles paste operation for process groups and processors
 */
export const handlePasteProcessGroupAction = async (context: PasteProcessGroupContext) => {
  const {
    copyResponse,
    parentGroupId,
    isInsideProcessGroup,
    dispatch,
    setCopyResponse,
    setProcessGroups,
    processGroups,
    setProcessorsWithReposition,
    
  } = context;

  if (!copyResponse || !parentGroupId) {
    console.log('No copy response available for paste operation');
    return;
  }
  
  // Extract response and position from copyResponse object
  const apiResponse = copyResponse.response || copyResponse;
  const originalPosition = copyResponse.position || { x: 0, y: 0 };
  // Calculate paste position - place beside the copied card (to the right)
  const CARD_WIDTH = 280;
  const SPACING = 20;
  const pastePosition = {
    x: originalPosition.x + CARD_WIDTH + SPACING,
    y: originalPosition.y
  };
  
  try {
    const pasteResponse = await nifiApiService.pasteProcessGroup(
      parentGroupId, 
      apiResponse,
      pastePosition.x,
      pastePosition.y
    );
    // Wait a bit for the server to process the paste
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // If inside process group and we have the necessary functions, immediately refresh processors
    // This ensures the new processor appears in the list without needing to reload the entire process groups list, which can cause shuffling.
    if (isInsideProcessGroup && setProcessorsWithReposition) {
      await loadProcessorsWhenReady(
        dispatch,
        parentGroupId,
        setProcessorsWithReposition,
        { appendNewAtEnd: true }
      );
      console.log('[PASTE] Processors list refreshed after paste');
    } else if (setProcessGroups && processGroups && pasteResponse) {
      // For process groups - extract pasted item and insert beside copied card
      await handleProcessGroupsPaste(
        pasteResponse,
        pastePosition,
        originalPosition,
        setProcessGroups,
        processGroups,
        dispatch,
        parentGroupId
      );
    } else {
      // Fallback to Redux dispatch if setProcessGroups not available
      console.warn('[PASTE] setProcessGroups not available, using server reload (may cause shuffling)');
      await dispatch(fetchFlowProcessGroups({
        parentGroupId: parentGroupId,
        uiOnly: true
      }));
      console.log('[PASTE] Process group pasted and list refreshed from server');
    }
    
    setCopyResponse(null);
    try {
      // Persist pasted processor IDs so ordering can be preserved across a page reload
      const pastedIds = extractProcessorIdsFromPasteResponse(pasteResponse || {});
      if (pastedIds.length > 0) {
        const record = { ids: pastedIds, ts: Date.now() };
        try {
          localStorage.setItem('recentlyPastedProcessorIds', JSON.stringify(record));
          console.log('Stored recently pasted processor IDs for reload handling:', pastedIds);
        } catch (e) {
          console.warn('Failed to write recentlyPastedProcessorIds to localStorage', e);
        }
      }
    } catch (err) {
      console.warn('Failed to extract pasted processor IDs:', err);
    }
  } catch (error) {
    console.error('Failed to paste:', error);
    const itemType = isInsideProcessGroup ? 'processor' : 'process group';
    alert(`Failed to paste ${itemType}. Please check console for details.`);
  }
};

// Helper: extract processor IDs from a paste response object
const extractProcessorIdsFromPasteResponse = (obj: any): string[] => {
  const ids: string[] = [];
  const visit = (node: any, keyPath: string[] = []) => {
    if (!node || typeof node !== 'object') return;
    if (node.id && typeof node.id === 'string') {
      const path = keyPath.join('.').toLowerCase();
      if (path.includes('processor') || path.includes('processors') || node.component?.type?.toLowerCase()?.includes('processor')) {
        ids.push(node.id);
      }
    }
    for (const k of Object.keys(node)) {
      visit(node[k], [...keyPath, k]);
    }
  };
  visit(obj, []);
  return Array.from(new Set(ids));
};

/**
 * Extract process group data from paste API response
 * Maps the response to the format expected by the UI
 */
const extractProcessGroupFromPasteResponse = (pasteResponse: any): any => {
  try {
    console.log('[PASTE] Extracting process group from response:', pasteResponse);
    
    // The paste response structure can vary, check common paths
    let processGroup = null;
    
    // Try to find the process group data in response
    if (pasteResponse.processGroup) {
      processGroup = pasteResponse.processGroup;
    } else if (pasteResponse.component) {
      processGroup = pasteResponse;
    } else if (pasteResponse.flow?.processGroups && pasteResponse.flow.processGroups.length > 0) {
      processGroup = pasteResponse.flow.processGroups[0];
    } else if (Array.isArray(pasteResponse) && pasteResponse.length > 0) {
      processGroup = pasteResponse[0];
    } else {
      processGroup = pasteResponse;
    }
    
    // Extract component data (NiFi API often nests data under 'component')
    const component = processGroup.component || processGroup;
    const status = processGroup.status || component.status || {};
    const aggregateSnapshot = status.aggregateSnapshot || {};
    
    // Calculate counts
    const runningCount = component.runningCount || aggregateSnapshot.runningCount || 0;
    const stoppedCount = component.stoppedCount || aggregateSnapshot.stoppedCount || 0;
    const disabledCount = component.disabledCount || aggregateSnapshot.disabledCount || 0;
    
    // Calculate total active processors
    const totalProcessors = runningCount + stoppedCount + disabledCount;
    
    // Process group is disabled only if ALL processors are disabled
    const initialDisabledState = totalProcessors > 0 && disabledCount === totalProcessors;
    
    // Map to the format expected by ProcessGroupBox
    const mapped = {
      id: processGroup.id || component.id,
      name: component.name || 'Unnamed Process Group',
      parameterContext: component.parameterContext || 'None',
      position: component.position || { x: 0, y: 0 },
      runningCount,
      stoppedCount,
      invalidCount: component.invalidCount || aggregateSnapshot.invalidCount || 0,
      disabledCount,
      activeRemotePortCount: component.activeRemotePortCount || aggregateSnapshot.activeRemotePortCount || 0,
      inactiveRemotePortCount: component.inactiveRemotePortCount || aggregateSnapshot.inactiveRemotePortCount || 0,
      queued: aggregateSnapshot.queued || '0 / 0 bytes',
      input: aggregateSnapshot.input || '0 (0 bytes)',
      read: aggregateSnapshot.read || '0 bytes',
      written: aggregateSnapshot.written || '0 bytes',
      output: aggregateSnapshot.output || '0 (0 bytes)',
      upToDateCount: component.upToDateCount || aggregateSnapshot.upToDateCount || 0,
      locallyModifiedCount: component.locallyModifiedCount || aggregateSnapshot.locallyModifiedCount || 0,
      staleCount: component.staleCount || aggregateSnapshot.staleCount || 0,
      locallyModifiedAndStaleCount: component.locallyModifiedAndStaleCount || aggregateSnapshot.locallyModifiedAndStaleCount || 0,
      syncFailureCount: component.syncFailureCount || aggregateSnapshot.syncFailureCount || 0,
      initialDisabledState,
    };
    
    console.log('[PASTE] Extracted process group:', mapped);
    return mapped;
  } catch (error) {
    console.error('[PASTE] Error extracting process group from response:', error);
    return null;
  }
};

