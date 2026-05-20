// Helper functions to reduce cognitive complexity in layout.tsx
// REFACTOR: Removed mergeCanvasItemsStable, saveCanvasLayout, loadCanvasLayout imports
// Using deterministic layout now - no localStorage-based positioning
import { AppDispatch } from '../store/configureStore';
import { fetchFlowProcessGroups } from '../store/Actions/nifiActions';
import { mapProcessorForDisplay, mapProcessorsForDisplay } from '../utils/processorMapper';
import { mapProcessGroupsForDisplay } from '../utils/processGroupMapper';
import { nifiApiService } from '../api/nifi/nifiApiService';
import { cleanupConnectionState } from './layoutUtils';

/**
 * Determines if a click target is on a menu or interactive element
 */
export const isMenuOrInteractiveElement = (target: HTMLElement): boolean => {
  return Boolean(
    target.closest('.MuiMenu-root') ||
    target.closest('.MuiMenuItem-root') ||
    target.closest('.MuiPopover-root') ||
    target.closest('.tab-navigation') ||
    target.closest('.horizontal-nav-bar')
  );
};

/**
 * Determines if a click target is on a process group box
 */
export const isProcessGroupClick = (target: HTMLElement): boolean => {
  return target.closest('.process-group-box') !== null;
};

/**
 * Determines if an element is editable (input, textarea, contenteditable)
 */
export const isEditableElement = (target: HTMLElement): boolean => {
  return Boolean(
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.isContentEditable ||
    target.closest('input, textarea, [contenteditable="true"]')
  );
};

/**
 * Handles configuration action based on context
 */
export const handleConfigurationAction = (
  isInsideProcessGroup: boolean,
  selectedBoxId: string | undefined,
  processors: Array<{ id: string }>,
  isProcessGroupSelected: () => boolean,
  setTriggerConfigure: (updater: (prev: number) => number) => void,
  handleViewChange: (view: 'main' | 'controller-services') => void
): void => {
  // Check if we're inside a process group and a processor is selected
  if (isInsideProcessGroup && selectedBoxId) {
    // Only treat it as a processor if the item is marked as a processor
    const selectedProcessor = processors.find(p => p.id === selectedBoxId && p.isProcessor);
    if (selectedProcessor) {
      setTriggerConfigure(prev => prev + 1);
      return;
    }
  }
  
  // Check if a process group is selected (main view)
  if (isProcessGroupSelected() && selectedBoxId) {
    setTriggerConfigure(prev => prev + 1);
  } else {
    handleViewChange('controller-services');
  }
};

/**
 * Connection mouse up handler context - groups related setters to reduce parameter count
 */
export interface ConnectionMouseUpHandlerContext {
  setDraggingConnection: (connection: { sourceId: string; sourcePosition: { x: number; y: number }; currentPosition: { x: number; y: number } } | null) => void;
  setHighlightedProcessorId: (id: string | null) => void;
  setPendingConnection: (connection: { sourceId: string; targetId: string } | null) => void;
  setConnectionModalOpen: (open: boolean) => void;
}

/**
 * Creates mouse up handler for connection dragging - extracted to reduce cognitive complexity
 */
export const createConnectionMouseUpHandler = (
  draggingConnection: { sourceId: string } | null,
  connections: Array<{ sourceId: string }>,
  connectionModalOpen: boolean,
  pendingConnection: { sourceId: string; targetId: string } | null,
  context: ConnectionMouseUpHandlerContext
) => {
  return (e: MouseEvent) => {
    const targetElement = document.elementFromPoint(e.clientX, e.clientY);
    if (!targetElement || !draggingConnection) {
      cleanupConnectionState(context.setDraggingConnection, context.setHighlightedProcessorId, connectionModalOpen, pendingConnection);
      return;
    }

    const processorBox = targetElement.closest('[data-processor-id]');
    if (!processorBox) {
      cleanupConnectionState(context.setDraggingConnection, context.setHighlightedProcessorId, connectionModalOpen, pendingConnection);
      return;
    }

    const targetId = processorBox.getAttribute('data-processor-id');
    if (!targetId || targetId === draggingConnection.sourceId) {
      cleanupConnectionState(context.setDraggingConnection, context.setHighlightedProcessorId, connectionModalOpen, pendingConnection);
      return;
    }

    if (connectionModalOpen || pendingConnection) {
      return;
    }

    // Allow multiple connections between the same processors
    // No need to check for existing connections
    
    console.log('[Global Mouse Handler] Opening connection modal as fallback');
    context.setPendingConnection({
      sourceId: draggingConnection.sourceId,
      targetId: targetId
    });
    context.setConnectionModalOpen(true);
  };
};

/**
 * Handles processor selection callback - extracted to reduce cognitive complexity
 */
export const createProcessorSelectionHandler = (
  setIsProcessorSliderOpen: (open: boolean) => void,
  setProcessorsWithReposition: (updater: (prev: Array<any>) => Array<any>) => void,
  parentGroupId: string | null,
  isInsideProcessGroup: boolean,
  //  Note: we pass the full dispatch function here so the handler can perform additional actions like refreshing the flow after processor creation. This avoids needing to pass down multiple specific action handlers and keeps the handler self-contained.
  dispatch: AppDispatch
) => {
  return async (apiResponse: any, calculatedPosition: any) => {
    console.log('=== Processor Creation Callback ===');
    console.log('API Response:', apiResponse);
    console.log('Calculated Position:', calculatedPosition);
    console.log('isInsideProcessGroup:', isInsideProcessGroup);
    console.log('parentGroupId:', parentGroupId);
    
    setIsProcessorSliderOpen(false);
    
    if (!apiResponse) {
      console.warn('No processor data in API response:', apiResponse);
      return;
    }
    
    try {
      console.log('Processor data structure:', apiResponse);
      const mappedProcessor = mapProcessorForDisplay(apiResponse);
      
      // Set the position from calculatedPosition if available
      if (calculatedPosition && calculatedPosition.x !== undefined && calculatedPosition.y !== undefined) {
        mappedProcessor.position = {
          x: calculatedPosition.x,
          y: calculatedPosition.y,
        };
        console.log('Set processor position from calculatedPosition:', mappedProcessor.position);
      }
      
      console.log('Mapped processor (before repositioning):', mappedProcessor);
      
      if (!mappedProcessor.id) {
        console.error('Mapped processor missing ID:', mappedProcessor);
        return;
      }

      // REFACTOR: Removed localStorage persist logic
      // Deterministic layout handles all positioning based on name+id sort

      // Immediately append new processor to state
      setProcessorsWithReposition(prev => {
        console.log('Previous processors count:', prev.length);
        
        const exists = prev.some(p => p.id === mappedProcessor.id);
        if (exists) {
          console.log('Processor already exists in state, skipping duplicate');
          return prev;
        }

        // Ensure the new item is marked as a processor for correct handling in the UI
        if (mappedProcessor.isProcessor !== true) mappedProcessor.isProcessor = true;

        // REFACTOR: No manual order/position calculation needed
        // Just add the processor - deterministic layout will sort and position it
        return [...prev, mappedProcessor];
      });
    } catch (error) {
      console.error('Failed to map processor for display:', error, apiResponse);
      return;
    }
    
    if (!parentGroupId || !isInsideProcessGroup) {
      console.warn('Not refreshing flow - parentGroupId:', parentGroupId, 'isInsideProcessGroup:', isInsideProcessGroup);
      return;
    }

    try {
      // Refresh flow from API
      const response = await dispatch(fetchFlowProcessGroups({ parentGroupId: parentGroupId, uiOnly: true }));
      if (!response || typeof response !== 'object' || !('payload' in response)) return;
      const payload = response.payload as any;
      
      // Map API response to display format
      const rawProcessors = payload.processGroupFlow?.flow?.processors || [];
      const rawProcessGroups = payload.processGroupFlow?.flow?.processGroups || [];
      const mappedProcessors = mapProcessorsForDisplay(rawProcessors);
      const mappedProcessGroups = mapProcessGroupsForDisplay(rawProcessGroups);
      const allItems = [...mappedProcessors, ...mappedProcessGroups];

      // REFACTOR: Removed mergeCanvasItemsStable call
      // Just set the new processor list - deterministic layout will apply sort+positions
      setProcessorsWithReposition(allItems);
      
    } catch (error) {
      console.error('Failed to refresh process groups after processor creation:', error);
    }
  };
};

/**
 * Handles connection creation - extracted to reduce cognitive complexity
 */
export const createConnectionHandler = (
  pendingConnection: { sourceId: string; targetId: string } | null,
  parentGroupId: string | null,
  connections: Array<{ sourceId: string }>,
  setConnections: (connections: Array<any>) => void,
  setProcessorsWithReposition: (updater: (prev: Array<any>) => Array<any>) => void,
  setConnectionModalOpen: (open: boolean) => void,
  setPendingConnection: (connection: { sourceId: string; targetId: string } | null) => void
) => {
  return async (relationships: string[]) => {
    if (!pendingConnection || !parentGroupId) {
      setConnectionModalOpen(false);
      setPendingConnection(null);
      return;
    }

    try {
      // Allow multiple connections between the same processors
      // No need to check for existing connections
      
      console.log('Creating connection with relationships:', relationships);
      console.log('Source processor ID:', pendingConnection.sourceId);
      console.log('Target processor ID:', pendingConnection.targetId);
      console.log('Process group ID:', parentGroupId);

      console.log('Fetching source processor details...');
      const sourceProcessor = await nifiApiService.getProcessor(pendingConnection.sourceId);
      console.log('Source processor details:', sourceProcessor);

      console.log('Fetching target processor details...');
      const targetProcessor = await nifiApiService.getProcessor(pendingConnection.targetId);
      console.log('Target processor details:', targetProcessor);

      console.log('Creating connection via API...');
      const connectionResponse = await nifiApiService.createConnection(
        parentGroupId,
        pendingConnection.sourceId,
        pendingConnection.targetId,
        relationships
      );
      console.log('Connection created successfully:', connectionResponse);
      
      // Use the real NiFi connection ID from the API response
      const newConnection = {
        id: connectionResponse.id, // NiFi-assigned ID
        sourceId: pendingConnection.sourceId,
        targetId: pendingConnection.targetId,
        relationships: relationships
      };
      setConnections([...connections, newConnection]);
      console.log('Connection added to local state:', newConnection);
    } catch (error) {
      console.error('Failed to create connection:', error);
    }
    
    setConnectionModalOpen(false);
    setPendingConnection(null);
  };
};

