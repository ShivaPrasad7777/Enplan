// Action setup for Layout - extracted
import { useCallback } from 'react';
import { AppDispatch } from '../store/configureStore';
import { handleDeleteActionHelper, handleCopyActionHelper } from './layoutComplexityHelpers';
import { handleProcessGroupActionWithSelection } from './layoutHandlerHelpers';
import { 
  handleToolbarActionWithContext, 
  ToolbarActionContext, 
  ProcessGroupActionContext,
  handleDeleteConfirmAction, 
  handleCopyProcessGroupAction 
} from './layoutActionHandlers';
import { nifiApiService } from '../api/nifi/nifiApiService';
import { createCopyProcessorHandler } from './layoutProcessorCopyHelpers';

export interface LayoutActionSetupState {
  isInsideProcessGroup: boolean;
  selectedBoxId: string | undefined;
  selectedBoxName: string | undefined;
  parentGroupId: string | null;
  processors: any[];
  processGroups: any[];
  isProcessGroupSelected: () => boolean;
}

export interface LayoutActionSetupSetters {
  setShowDeleteWarning: (show: boolean) => void;
  setTriggerConfigure: (updater: (prev: number) => number) => void;
  setProcessorsWithReposition: (processors: any[]) => void;
  setProcessGroups: (groups: any[]) => void;
  dispatch: AppDispatch;
  setSelectedBoxId: (id: string | undefined) => void;
  setSelectedBoxName: (name: string | undefined) => void;
  setCopyResponse: (response: any) => void;
}

export interface LayoutActionSetupCallbacks {
  handleViewChange: (view: 'main' | 'controller-services') => void;
  handlePasteProcessGroup: () => Promise<void>;
  handleStartProcessGroup: () => Promise<void>;
  handleStopProcessGroup: () => Promise<void>;
  handleEnableProcessGroup: () => Promise<void>;
  handleDisableProcessGroup: () => Promise<void>;
}

/**
 * Sets up all action handlers for Layout component
 */
export const useLayoutActionSetup = (
  actionState: LayoutActionSetupState,
  setters: LayoutActionSetupSetters,
  callbacks: LayoutActionSetupCallbacks
) => {
  const {
    isInsideProcessGroup,
    selectedBoxId,
    selectedBoxName,
    parentGroupId,
    processors,
    processGroups,
    isProcessGroupSelected,
  } = actionState;

  const {
    setShowDeleteWarning,
    setTriggerConfigure,
    setProcessorsWithReposition,
    setProcessGroups,
    dispatch,
    setSelectedBoxId,
    setSelectedBoxName,
    setCopyResponse,
  } = setters;

  const {
    handleViewChange,
    handlePasteProcessGroup,
    handleStartProcessGroup,
    handleStopProcessGroup,
    handleEnableProcessGroup,
    handleDisableProcessGroup,
  } = callbacks;

  // Handle delete action - extracted to reduce complexity
  const handleDeleteAction = useCallback(() => {
    handleDeleteActionHelper(isProcessGroupSelected, setShowDeleteWarning);
  }, [isProcessGroupSelected, setShowDeleteWarning]);

  // Handle copy for processors
  const handleCopyProcessor = useCallback(async () => {
    const handler = createCopyProcessorHandler(
      selectedBoxId,
      selectedBoxName,
      parentGroupId,
      isInsideProcessGroup,
      setCopyResponse,
      setProcessorsWithReposition,
      dispatch
    );
    await handler();
  }, [selectedBoxId, selectedBoxName, parentGroupId, isInsideProcessGroup, setCopyResponse, setProcessorsWithReposition, dispatch]);

  // Extracted deletion helpers to top-level of this hook to avoid deep nesting
  const deleteSelectedProcessor = useCallback(async (id: string) => {
    try {
      await nifiApiService.deleteProcessor(id);
      if (setProcessorsWithReposition) {
        setProcessorsWithReposition((prev: any[]) => prev.filter(p => p.id !== id));
      }
      setSelectedBoxId(undefined);
      console.log('[DELETE] Processor deleted successfully:', id);
      return true;
    } catch (error) {
      console.error('[DELETE] Failed to delete processor:', error);
      return false;
    }
  }, [setProcessorsWithReposition, setSelectedBoxId]);

  const deleteSelectedNestedGroup = useCallback(async (id: string) => {
    try {
      await nifiApiService.deleteProcessGroup(id);
      if (setProcessorsWithReposition) {
        setProcessorsWithReposition((prev: any[]) => prev.filter(p => p.id !== id));
      }
      setSelectedBoxId(undefined);
      console.log('[DELETE] Nested process group deleted successfully:', id);
      return true;
    } catch (error) {
      console.error('[DELETE] Failed to delete nested process group:', error);
      return false;
    }
  }, [setProcessorsWithReposition, setSelectedBoxId]);

  // Handle copy from toolbar or dropdown menu - extracted to reduce complexity
  const handleCopyProcessGroup = useCallback(async () => {
    const copyContext: ProcessGroupActionContext = {
      selectedBoxId,
      selectedBoxName,
      parentGroupId,
      dispatch,
      setSelectedBoxId,
      setSelectedBoxName,
      setShowDeleteWarning,
      setCopyResponse,
      processGroups,
    };
    
    await handleCopyProcessGroupAction(copyContext);
  }, [selectedBoxId, selectedBoxName, parentGroupId, dispatch, setSelectedBoxId, setSelectedBoxName, setShowDeleteWarning, setCopyResponse, processGroups]);

  // Handle process group action that requires selection
  const handleProcessGroupAction = useCallback(async (action: () => Promise<void>, actionName: string) => {
    await handleProcessGroupActionWithSelection(action, actionName, isProcessGroupSelected);
  }, [isProcessGroupSelected]);

  // Handle copy action - extracted to reduce complexity
  const handleCopyAction = useCallback(async () => {
    const triggerConfigureWrapper = (value: number | undefined) => {
      if (value !== undefined) {
        setTriggerConfigure(() => value);
      }
    };
    await handleCopyActionHelper(
      {
        isInsideProcessGroup,
        selectedBoxId,
        processors,
        isProcessGroupSelected,
        setTriggerConfigure: triggerConfigureWrapper,
        handleViewChange,
        handleDeleteAction,
        handleCopyAction,
        handlePasteProcessGroup,
        handleProcessGroupAction,
        handleStartProcessGroup,
        handleStopProcessGroup,
        handleEnableProcessGroup,
        handleDisableProcessGroup,
      },
      handleCopyProcessor,
      handleCopyProcessGroup
    );
  }, [
    isInsideProcessGroup,
    selectedBoxId,
    processors,
    isProcessGroupSelected,
    setTriggerConfigure,
    handleViewChange,
    handleDeleteAction,
    handlePasteProcessGroup,
    handleProcessGroupAction,
    handleStartProcessGroup,
    handleStopProcessGroup,
    handleEnableProcessGroup,
    handleDisableProcessGroup,
    handleCopyProcessor,
    handleCopyProcessGroup,
  ]);

  // Handle toolbar actions - extracted to reduce complexity
  const handleToolbarAction = useCallback(async (action: string) => {
    const toolbarContext: ToolbarActionContext = {
      isInsideProcessGroup,
      selectedBoxId,
      processors,
      isProcessGroupSelected,
      setTriggerConfigure,
      handleViewChange,
      handleDeleteAction,
      handleCopyAction,
      handlePasteProcessGroup,
      handleProcessGroupAction,
      handleStartProcessGroup,
      handleStopProcessGroup,
      handleEnableProcessGroup,
      handleDisableProcessGroup,
    };
    
    await handleToolbarActionWithContext(action, toolbarContext);
  }, [
    isInsideProcessGroup,
    selectedBoxId,
    processors,
    isProcessGroupSelected,
    setTriggerConfigure,
    handleViewChange,
    handleDeleteAction,
    handleCopyAction,
    handlePasteProcessGroup,
    handleProcessGroupAction,
    handleStartProcessGroup,
    handleStopProcessGroup,
    handleEnableProcessGroup,
    handleDisableProcessGroup,
  ]);

  // Handle delete confirmation - close the alert immediately, call API, then remove UI on success
  const handleDeleteConfirm = useCallback(async () => {
    // Close the delete confirmation UI immediately
    setShowDeleteWarning(false);

    // If we're inside a process group and a processor is selected, delete the processor
    if (isInsideProcessGroup && selectedBoxId) {
      // Only treat it as a processor if the item is marked as a processor
      const selectedProcessor = processors.find(p => p.id === selectedBoxId && p.isProcessor);
      if (selectedProcessor) {
        // If it's a processor, call the processor deletion helper which handles API call and state update
        const ok = await deleteSelectedProcessor(selectedBoxId);
        if (ok) return;
      }

      const selectedGroup = processors.find(p => p.id === selectedBoxId && !p.isProcessor);
      if (selectedGroup) {
        const ok = await deleteSelectedNestedGroup(selectedBoxId);
        if (ok) return;
      }
    }

    // Fallback: process-group deletion flow. Ensure the alert is closed before proceeding.
    const deleteContext: ProcessGroupActionContext = {
      selectedBoxId,
      selectedBoxName,
      parentGroupId,
      dispatch,
      setSelectedBoxId,
      setSelectedBoxName,
      setShowDeleteWarning,
      setCopyResponse,
      processGroups,
      setProcessGroups,
    };

    await handleDeleteConfirmAction(deleteContext);
  }, [isInsideProcessGroup, selectedBoxId, selectedBoxName, parentGroupId, dispatch, setSelectedBoxId, setSelectedBoxName, setShowDeleteWarning, setCopyResponse, processors, processGroups, setProcessorsWithReposition, setProcessGroups]);

  // Handle delete cancellation
  const handleDeleteCancel = useCallback(() => {
    setShowDeleteWarning(false);
  }, [setShowDeleteWarning]);

  return {
    handleDeleteAction,
    handleCopyAction,
    handleCopyProcessor,
    handleCopyProcessGroup,
    handleProcessGroupAction,
    handleToolbarAction,
    handleDeleteConfirm,
    handleDeleteCancel,
  };
};

