// Helper functions for layout.tsx
import { ToolbarActionContext } from './layoutActionHandlers';

/**
 * Handle configuration action - extracted to reduce complexity
 */
export const handleConfigurationActionHelper = (context: ToolbarActionContext): void => {
  const {
    isInsideProcessGroup,
    selectedBoxId,
    processors,
    isProcessGroupSelected,
    setTriggerConfigure,
    handleViewChange,
  } = context;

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
 * Handle delete action - extracted to reduce complexity
 */
export const handleDeleteActionHelper = (
  isProcessGroupSelected: () => boolean,
  setShowDeleteWarning: (show: boolean) => void
): void => {
  if (isProcessGroupSelected()) {
    setShowDeleteWarning(true);
  } else {
    console.log('No process group selected for deletion');
  }
};

/**
 * Handle copy action - extracted to reduce complexity
 */
export const handleCopyActionHelper = async (
  context: ToolbarActionContext,
  handleCopyProcessor: () => Promise<void>,
  handleCopyProcessGroup: () => Promise<void>
): Promise<void> => {
  const { isInsideProcessGroup, selectedBoxId, processors, isProcessGroupSelected } = context;

  // Check if we're inside a process group and a processor is selected
  if (isInsideProcessGroup && selectedBoxId) {
    // Only treat it as a processor if the item is marked as a processor
    const selectedProcessor = processors.find(p => p.id === selectedBoxId && p.isProcessor);
    if (selectedProcessor) {
      await handleCopyProcessor();
      return;
    }
  }
  
  // Check if a process group is selected (main view)
  if (isProcessGroupSelected()) {
    await handleCopyProcessGroup();
  } else {
    console.log('No process group or processor selected for copying');
  }
};



