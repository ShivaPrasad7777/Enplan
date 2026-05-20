// Custom hook to manage action handlers and reduce cognitive complexity
import { useCallback } from 'react';
import { nifiApiService } from '../../api/nifi/nifiApiService';
import { handleProcessorCopy, handleProcessorDelete, handleProcessorEnable, handleProcessorDisable } from './ProcessGroupBoxProcessorHandlers';
import { handleProcessGroupCopy, handleProcessGroupDelete, handleProcessGroupEnable, handleProcessGroupDisable } from './ProcessGroupBoxProcessGroupHandlers';

import { Processor } from '../../pages/useLayoutProcessors';

export interface ProcessGroupBoxActionsContext {
  id: string;
  name: string;
  position: { x: number; y: number };
  parentGroupId?: string;
  isProcessor: boolean;
  onCopy?: () => void;
  setCopyResponse?: (response: any) => void;
  onDelete?: (deletedId?: string) => void;
  setIsBoxDisabled: (disabled: boolean) => void;
  setShowDeleteWarning: (show: boolean) => void;
  setProcessorsWithReposition?: (processors: Processor[] | ((prev: Processor[]) => Processor[])) => void;
}

/**
 * Custom hook to manage process group box action handlers
 */
export const useProcessGroupBoxActions = (context: ProcessGroupBoxActionsContext) => {
  const {
    id,
    name,
    position,
    parentGroupId,
    isProcessor,
    onCopy,
    setCopyResponse,
    onDelete,
    setIsBoxDisabled,
    setShowDeleteWarning,
    setProcessorsWithReposition,
  } = context;

  const handleCopyProcessGroup = useCallback(async () => {
    const actionContext = { id, name, position, parentGroupId, onCopy, setCopyResponse };
    if (isProcessor) {
      await handleProcessorCopy(actionContext);
    } else {
      await handleProcessGroupCopy(actionContext);
    }
  }, [id, name, position, parentGroupId, isProcessor, onCopy, setCopyResponse]);

  const handleStartProcessGroup = useCallback(async () => {
    console.log(`Starting process group: ${id} (${name})`);
    try {
      if (isProcessor) {
        await nifiApiService.startProcessor(id);
        console.log('Processor started successfully');
        if (setProcessorsWithReposition) {
          setProcessorsWithReposition((prev: any[]) => prev.map(p => p.id === id ? { ...p, runningCount: 1, stoppedCount: 0 } : p));
        }
        try {
          if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
            window.dispatchEvent(new CustomEvent('process-box-state-changed', { detail: { id, state: 'RUNNING' } }));
          }
        } catch (e) {}
      } else {
        await nifiApiService.startProcessGroup(id);
        console.log('Process group started successfully');
      }
      // Removed onCopy() call - no need to refresh list after start since it doesn't change layout
    } catch (error) {
      console.error('Failed to start process group/processor:', error);
    }
  }, [id, name]);

  const handleStopProcessGroup = useCallback(async () => {
    console.log(`Stopping process group: ${id} (${name})`);
    try {
      if (isProcessor) {
        await nifiApiService.stopProcessor(id);
        console.log('Processor stopped successfully');
        if (setProcessorsWithReposition) {
          setProcessorsWithReposition((prev: any[]) => prev.map(p => p.id === id ? { ...p, runningCount: 0, stoppedCount: 1 } : p));
        }
        try {
          if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
            window.dispatchEvent(new CustomEvent('process-box-state-changed', { detail: { id, state: 'STOPPED' } }));
          }
        } catch (e) {}
      } else {
        await nifiApiService.stopProcessGroup(id);
        console.log('Process group stopped successfully');
      }
      // Removed onCopy() call - no need to refresh list after stop since it doesn't change layout
    } catch (error) {
      console.error('Failed to stop process group/processor:', error);
    }
  }, [id, name]);

  const handleEnableProcessGroup = useCallback(async () => {
    if (isProcessor) {
      await handleProcessorEnable({
        id,
        name,
        parentGroupId,
        onCopy,
      });
      setIsBoxDisabled(false);
      // Notify other UI pieces (global toolbar / header) that the disabled
      // state changed so they can update immediately without requiring a
      // full page refresh. This is a best-effort, non-critical event used
      // only for runtime UI synchronisation.
      try {
        if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
          window.dispatchEvent(new CustomEvent('process-box-disabled-changed', { detail: { id, disabled: false } }));
        }
      } catch (e) {
        // best-effort
      }
    } else {
      await handleProcessGroupEnable({
        id,
        name,
        parentGroupId,
        onCopy,
        setIsBoxDisabled,
      });
      // Emit the same notification for process-groups as well (keeps
      // toolbar/header in sync when group-level enable completes).
      try {
        if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
          window.dispatchEvent(new CustomEvent('process-box-disabled-changed', { detail: { id, disabled: false } }));
        }
      } catch (e) {
        // best-effort
      }
    }
  }, [id, name, parentGroupId, isProcessor, onCopy, setIsBoxDisabled]);

  const handleDisableProcessGroup = useCallback(async () => {
    if (isProcessor) {
      await handleProcessorDisable({
        id,
        name,
        parentGroupId,
        onCopy,
      });
      setIsBoxDisabled(true);
      // Notify listeners that this processor was disabled so UI can
      // immediately reflect the change (menu already updates; header/toolbar
      // may subscribe to this event to refresh their state).
      try {
        if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
          window.dispatchEvent(new CustomEvent('process-box-disabled-changed', { detail: { id, disabled: true } }));
        }
      } catch (e) {
        // best-effort
      }
    } else {
      await handleProcessGroupDisable({
        id,
        name,
        parentGroupId,
        onCopy,
        setIsBoxDisabled,
      });
      // And emit for process-group disables as well.
      try {
        if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
          window.dispatchEvent(new CustomEvent('process-box-disabled-changed', { detail: { id, disabled: true } }));
        }
      } catch (e) {
        // best-effort
      }
    }
  }, [id, name, parentGroupId, isProcessor, onCopy, setIsBoxDisabled]);

  const handleDeleteConfirm = useCallback(async () => {
    // Close the delete confirmation immediately
    setShowDeleteWarning(false);

    const deleteContext = { 
      id, 
      name, 
      parentGroupId, 
      onDelete: isProcessor ? () => onDelete?.(id) : onDelete, // Pass processor ID to onDelete callback
      setProcessorsWithReposition: isProcessor ? setProcessorsWithReposition : undefined
    };

    try {
      if (isProcessor) {
        await handleProcessorDelete(deleteContext);
      } else {
        await handleProcessGroupDelete(deleteContext);
      }
    } catch (error) {
      console.error('Failed to delete:', error);
    }
  }, [id, name, parentGroupId, isProcessor, onDelete, setShowDeleteWarning, setProcessorsWithReposition]);

  const handleDeleteCancel = useCallback(() => {
    setShowDeleteWarning(false);
  }, [setShowDeleteWarning]);

  return {
    handleCopyProcessGroup,
    handleStartProcessGroup,
    handleStopProcessGroup,
    handleEnableProcessGroup,
    handleDisableProcessGroup,
    handleDeleteConfirm,
    handleDeleteCancel,
  };
};


