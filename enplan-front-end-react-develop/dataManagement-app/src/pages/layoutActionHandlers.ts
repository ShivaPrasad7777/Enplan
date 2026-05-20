// Action handlers for layout.tsx
import { AppDispatch } from '../store/configureStore';
import { nifiApiService } from '../api/nifi/nifiApiService';
import { handleConfigurationActionHelper } from './layoutComplexityHelpers';

/**
 * Context for process group actions
 */
export interface ProcessGroupActionContext {
  selectedBoxId: string | undefined;
  selectedBoxName: string | undefined;
  parentGroupId: string;
  dispatch: AppDispatch;
  setSelectedBoxId: (id: string | undefined) => void;
  setSelectedBoxName: (name: string | undefined) => void;
  setShowDeleteWarning: (show: boolean) => void;
  setCopyResponse: (response: any) => void;
  processGroups?: Array<{ id: string; position: { x: number; y: number } }>;
  setProcessGroups?: (groups: any[]) => void;
}

/**
 * Handle delete confirmation
 */
export const handleDeleteConfirmAction = async (context: ProcessGroupActionContext): Promise<void> => {
  // Include `selectedBoxName` so logging doesn't reference an undefined variable
  const { selectedBoxId, selectedBoxName, setShowDeleteWarning, setSelectedBoxId, setProcessGroups, processGroups } = context;
  
  if (!selectedBoxId) {
    return;
  }
  
  console.log(`[DELETE] Deleting process group from toolbar: ${selectedBoxId} (${selectedBoxName})`);
  try {
    await nifiApiService.deleteProcessGroup(selectedBoxId);
    
    // Remove from local state instead of server refresh to avoid shuffling
    if (setProcessGroups && processGroups) {
      setProcessGroups(processGroups.filter((g: any) => g.id !== selectedBoxId));
      console.log('[DELETE] Process group removed from local state:', selectedBoxId);
    }
  } catch (error) {
    // Error handling for delete process group
  } finally {
    setShowDeleteWarning(false);
    setSelectedBoxId(undefined);
  }
};

/**
 * Handle copy process group
 */
export const handleCopyProcessGroupAction = async (context: ProcessGroupActionContext): Promise<void> => {
  const { selectedBoxId, parentGroupId, setCopyResponse, processGroups } = context;
  
  if (!selectedBoxId) {
    return;
  }
  if (!parentGroupId) {
    return;
  }
  try {
    const response = await nifiApiService.copyProcessGroup(parentGroupId, [selectedBoxId]);
    
    // Find the position of the selected process group
    const selectedGroup = processGroups?.find(g => g.id === selectedBoxId);
    const position = selectedGroup?.position || { x: 0, y: 0 };
    
    // Store both response and position (same as dropdown copy)
    setCopyResponse({
      response: response,
      position: position
    });
    console.log('[COPY] Copy response stored with position:', position);
    
    // Note: Not refreshing list to avoid repositioning (same as dropdown behavior)
    console.log('[COPY] Process group copied successfully');
  } catch (error) {
    console.error('[COPY] Failed to copy process group:', error);
  }
};

/**
 * Handle toolbar action with context
 */
export interface ToolbarActionContext {
  isInsideProcessGroup: boolean;
  selectedBoxId: string | undefined;
  processors: Array<{ id: string }>;
  isProcessGroupSelected: () => boolean;
  setTriggerConfigure: (updater: (prev: number) => number) => void;
  handleViewChange: (view: 'main' | 'controller-services') => void;
  handleDeleteAction: () => void;
  handleCopyAction: () => Promise<void>;
  handlePasteProcessGroup: () => Promise<void>;
  handleProcessGroupAction: (action: () => Promise<void>, actionName: string) => Promise<void>;
  handleStartProcessGroup: () => Promise<void>;
  handleStopProcessGroup: () => Promise<void>;
  handleEnableProcessGroup: () => Promise<void>;
  handleDisableProcessGroup: () => Promise<void>;
}

/**
 * Handle toolbar action
 */
export const handleToolbarActionWithContext = async (
  action: string,
  context: ToolbarActionContext
): Promise<void> => {
  const {
    handleDeleteAction,
    handleCopyAction,
    handlePasteProcessGroup,
    handleProcessGroupAction,
    handleStartProcessGroup,
    handleStopProcessGroup,
    handleEnableProcessGroup,
    handleDisableProcessGroup,
  } = context;
  
  console.log(`Layout: Toolbar action: ${action}`);
  
  const actionMap: Record<string, () => void | Promise<void>> = {
    'delete': handleDeleteAction,
    'copy': handleCopyAction,
    'paste': handlePasteProcessGroup,
    'Start': () => handleProcessGroupAction(handleStartProcessGroup, 'starting'),
    'Stop': () => handleProcessGroupAction(handleStopProcessGroup, 'stopping'),
    'Enable': () => handleProcessGroupAction(handleEnableProcessGroup, 'enabling'),
    'Disable': () => handleProcessGroupAction(handleDisableProcessGroup, 'disabling'),
    'configuration': () => {
      handleConfigurationActionHelper(context);
    }
  };
  
  const handler = actionMap[action];
  if (handler) {
    await handler();
  }
};

