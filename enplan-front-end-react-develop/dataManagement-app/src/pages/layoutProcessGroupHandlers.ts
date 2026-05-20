// Handler functions for process group operations in layout.tsx
import { AppDispatch } from '../store/configureStore';
import { nifiApiService } from '../api/nifi/nifiApiService';

export interface ProcessGroupHandlerContext {
  selectedBoxId: string | undefined;
  selectedBoxName: string | undefined;
  parentGroupId: string;
  dispatch: AppDispatch;
  isInsideProcessGroup: boolean;
  // processors array may include both processors and child process groups
  // `isProcessor` is used to distinguish actual processors from process groups
  processors: Array<{ id: string; name: string; isProcessor?: boolean }>;
  setProcessorsWithReposition: (processors: any[] | ((prev: any[]) => any[])) => void;
  // Including processGroups and setProcessGroups in context for potential use in handlers, even if not currently used by all handlers. This avoids needing to refactor the context interface if a handler later needs to update the process groups list after an action.
  processGroups: any[];
  setProcessGroups: React.Dispatch<React.SetStateAction<any[]>>;
}

/**
 * Dispatch state change event to notify toolbar/header
 * Extracted to reduce cognitive complexity
 */
const dispatchStateChangeEvent = (id: string, disabled: boolean): void => {
  try {
    if (typeof window !== 'undefined' && typeof CustomEvent !== 'undefined') {
      window.dispatchEvent(new CustomEvent('process-box-disabled-changed', { detail: { id, disabled } }));
    }
  } catch (e) {
    // best-effort
  }
};

/**
 * Enable processor
 * Extracted to reduce cognitive complexity
 */
const enableProcessor = async (
  processorId: string,
  processorName: string,
  setProcessorsWithReposition: (processors: any[] | ((prev: any[]) => any[])) => void
): Promise<void> => {
  console.log(`Enabling processor: ${processorId} (${processorName})`);
  try {
    await nifiApiService.enableProcessor(processorId);
    console.log('Processor enabled successfully');
    setProcessorsWithReposition((prev: any[]) => 
      prev.map(p => p.id === processorId ? { ...p, initialDisabledState: false } : p)
    );
    dispatchStateChangeEvent(processorId, false);
  } catch (error) {
    console.error('Failed to enable processor:', error);
  }
};

/**
 * Enable process group
 * Extracted to reduce cognitive complexity
 */
const enableProcessGroup = async (
  groupId: string,
  groupName: string,
  setProcessGroups: React.Dispatch<React.SetStateAction<any[]>>
): Promise<void> => {
  console.log(`Enabling process group: ${groupId} (${groupName})`);
  try {
    await nifiApiService.enableProcessGroup(groupId);
    console.log('Process group enabled successfully');
    setProcessGroups((prev: any[]) => 
      prev.map(pg => pg.id === groupId ? { ...pg, disabledCount: 0, initialDisabledState: false } : pg)
    );
    dispatchStateChangeEvent(groupId, false);
  } catch (error) {
    console.error('Failed to enable process group:', error);
  }
};

// Enable nested process group (inside another process group) — update processors list
const enableNestedProcessGroup = async (
  groupId: string,
  groupName: string,
  setProcessorsWithReposition: (processors: any[] | ((prev: any[]) => any[])) => void
): Promise<void> => {
  console.log(`Enabling nested process group: ${groupId} (${groupName})`);
  try {
    await nifiApiService.enableProcessGroup(groupId);
    console.log('Nested process group enabled successfully');
    setProcessorsWithReposition((prev: any[]) => 
      prev.map(pg => pg.id === groupId ? { ...pg, disabledCount: 0, initialDisabledState: false } : pg)
    );
    dispatchStateChangeEvent(groupId, false);
  } catch (error) {
    console.error('Failed to enable nested process group:', error);
  }
};

/**
 * Disable processor
 * Extracted to reduce cognitive complexity
 */
const disableProcessor = async (
  processorId: string,
  processorName: string,
  setProcessorsWithReposition: (processors: any[] | ((prev: any[]) => any[])) => void
): Promise<void> => {
  console.log(`Disabling processor: ${processorId} (${processorName})`);
  try {
    await nifiApiService.disableProcessor(processorId);
    console.log('Processor disabled successfully');
    setProcessorsWithReposition((prev: any[]) => 
      prev.map(p => p.id === processorId ? { ...p, initialDisabledState: true } : p)
    );
    dispatchStateChangeEvent(processorId, true);
  } catch (error) {
    console.error('Failed to disable processor:', error);
  }
};

/**
 * Disable process group
 * Extracted to reduce cognitive complexity
 */
const disableProcessGroup = async (
  groupId: string,
  groupName: string,
  setProcessGroups: React.Dispatch<React.SetStateAction<any[]>>
): Promise<void> => {
  console.log(`Disabling process group: ${groupId} (${groupName})`);
  try {
    await nifiApiService.disableProcessGroup(groupId);
    console.log('Process group disabled successfully');
    setProcessGroups((prev: any[]) => 
      prev.map(pg => {
        if (pg.id === groupId) {
          const totalProcessors = pg.runningCount + pg.stoppedCount + pg.disabledCount;
          return { ...pg, disabledCount: totalProcessors, initialDisabledState: true };
        }
        return pg;
      })
    );
    dispatchStateChangeEvent(groupId, true);
  } catch (error) {
    console.error('Failed to disable process group:', error);
  }
};

// Disable nested process group (inside another process group) — update processors list
const disableNestedProcessGroup = async (
  groupId: string,
  groupName: string,
  setProcessorsWithReposition: (processors: any[] | ((prev: any[]) => any[])) => void
): Promise<void> => {
  console.log(`Disabling nested process group: ${groupId} (${groupName})`);
  try {
    await nifiApiService.disableProcessGroup(groupId);
    console.log('Nested process group disabled successfully');
    setProcessorsWithReposition((prev: any[]) => 
      prev.map(pg => {
        if (pg.id === groupId) {
          const totalProcessors = (pg.runningCount ?? 0) + (pg.stoppedCount ?? 0) + (pg.disabledCount ?? 0);
          return { ...pg, disabledCount: totalProcessors, initialDisabledState: true };
        }
        return pg;
      })
    );
    dispatchStateChangeEvent(groupId, true);
  } catch (error) {
    console.error('Failed to disable nested process group:', error);
  }
};

/**
 * Handle start process group
 */
export const handleStartProcessGroupAction = async (context: ProcessGroupHandlerContext): Promise<void> => {
  const { selectedBoxId } = context;
  
  if (!selectedBoxId) {
    console.log('No process group selected for starting');
    return;
  }
  // Normalize indentation: log the start of the operation
  console.log(`Starting process group: ${selectedBoxId} (${context.selectedBoxName})`);
  try {
    // If inside a process group and a processor is selected, start the processor instead
    if (context.isInsideProcessGroup) {
      const selectedProcessor = context.processors?.find(p => p.id === selectedBoxId && p.isProcessor);
      if (selectedProcessor) {
        await nifiApiService.startProcessor(selectedBoxId);
        // Update local processor list to reflect running state
        if (context.setProcessorsWithReposition) {
          context.setProcessorsWithReposition((prev: any[]) => prev.map(p => p.id === selectedBoxId ? { ...p, runningCount: 1, stoppedCount: 0 } : p));
        }
        return;
      }
    }
    await nifiApiService.startProcessGroup(selectedBoxId);
    console.log('Process group started successfully');
    // Note: Not refreshing list to avoid repositioning/shuffling
  } catch (error) {
    console.error('Failed to start process group:', error);
  }
};

/**
 * Handle stop process group
 */
export const handleStopProcessGroupAction = async (context: ProcessGroupHandlerContext): Promise<void> => {
  const { selectedBoxId } = context;
  
  if (!selectedBoxId) {
    return;
  }
  try {
    // If inside a process group and a processor is selected, stop the processor instead
    if (context.isInsideProcessGroup) {
      const selectedProcessor = context.processors?.find(p => p.id === selectedBoxId && p.isProcessor);
      if (selectedProcessor) {
        await nifiApiService.stopProcessor(selectedBoxId);
        if (context.setProcessorsWithReposition) {
          context.setProcessorsWithReposition((prev: any[]) => prev.map(p => p.id === selectedBoxId ? { ...p, runningCount: 0, stoppedCount: 1 } : p));
        }
        return;
      }
    }
    await nifiApiService.stopProcessGroup(selectedBoxId);
    // Note: Not refreshing list to avoid repositioning/shuffling
  } catch (error) {
    // Error handling for stop process group
  }
};

/**
 * Handle enable process group or processor
 * Refactored to reduce cognitive complexity
 */
export const handleEnableProcessGroupAction = async (context: ProcessGroupHandlerContext): Promise<void> => {
  const { selectedBoxId, selectedBoxName, isInsideProcessGroup, processors, setProcessorsWithReposition, setProcessGroups } = context;
  
  if (!selectedBoxId) {
    console.log('No process group or processor selected for enabling');
    return;
  }
  
  // Check if we're inside a process group and a processor is selected
  if (isInsideProcessGroup) {
    // Ensure the found item is actually a processor (not a child process group)
    const selectedProcessor = processors.find(p => p.id === selectedBoxId && p.isProcessor);
    if (selectedProcessor) {
      await enableProcessor(selectedBoxId, selectedProcessor.name, setProcessorsWithReposition);
      return;
    }

    // If inside a process group, the selected item might be a nested process group
    const selectedGroup = processors.find(p => p.id === selectedBoxId && !p.isProcessor);
    if (selectedGroup) {
      await enableNestedProcessGroup(selectedBoxId, selectedGroup.name, setProcessorsWithReposition);
      return;
    }
  }
  
  // Enable process group
  await enableProcessGroup(selectedBoxId, selectedBoxName ?? '', setProcessGroups);
};

/**
 * Handle disable process group or processor
 * Refactored to reduce cognitive complexity
 */
export const handleDisableProcessGroupAction = async (context: ProcessGroupHandlerContext): Promise<void> => {
  const { selectedBoxId, selectedBoxName, isInsideProcessGroup, processors, setProcessorsWithReposition, setProcessGroups } = context;
  
  if (!selectedBoxId) {
    return;
  }
  
  // Check if we're inside a process group and a processor is selected
  if (isInsideProcessGroup) {
    // Ensure the found item is actually a processor (not a child process group)
    const selectedProcessor = processors.find(p => p.id === selectedBoxId && p.isProcessor);
    if (selectedProcessor) {
      await disableProcessor(selectedBoxId, selectedProcessor.name, setProcessorsWithReposition);
      return;
    }
    // If inside a process group, the selected item might be a nested process group
    const selectedGroup = processors.find(p => p.id === selectedBoxId && !p.isProcessor);
    if (selectedGroup) {
      await disableNestedProcessGroup(selectedBoxId, selectedGroup.name, setProcessorsWithReposition);
      return;
    }
  }
  
  // Disable process group
  await disableProcessGroup(selectedBoxId, selectedBoxName ?? '', setProcessGroups);
};

