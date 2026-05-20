// ProcessGroupBoxConfigureHandlers.ts - Configure handlers to reduce complexity
import { loadAndApplyProcessorConfig, ProcessorConfigSetters } from './ProcessGroupBoxProcessorConfigLoader';
import { loadProcessorConfiguration } from './ProcessGroupBoxConfigHelpers';
import { logProcessorConfigError } from './ProcessGroupBoxErrorUtils';
import { ProcessGroupBoxState } from './useProcessGroupBoxState';

export interface ProcessorConfigureSetters extends ProcessorConfigSetters {
  setShowConfigurationSlider: (show: boolean) => void;
  onConfigure?: () => void;
}

/**
 * Handle configure for processor
 */
export const handleProcessorConfigure = async (
  processorId: string,
  name: string,
  setters: ProcessorConfigureSetters
): Promise<void> => {
  try {
    console.log(`[Processor Configure] Fetching processor details and history for processor ID: ${processorId}`);
    console.log(`[Processor Configure] Processor ID type: ${typeof processorId}, length: ${processorId?.length}`);
    
    // Validate processor ID format (should be a UUID-like string)
    if (!processorId || typeof processorId !== 'string' || processorId.trim().length === 0) {
      console.error('[Processor Configure] Invalid processor ID:', processorId);
      throw new Error('Invalid processor ID');
    }
    
    // Call both APIs in parallel
    console.log('[Processor Configure] Calling getProcessor and getProcessorHistory APIs...');
    const { processorHistory } = await loadProcessorConfiguration(processorId);
    console.log('[Processor Configure] Processor history received:', processorHistory);
    
    // Load and apply processor configuration using shared function
    await loadAndApplyProcessorConfig(processorId, name, setters, 'Processor Configure');
    
    // Open configure slider after APIs are called (only if not already open)
    // Note: We can't check if it's open here since we don't have access to the state
    // The check is done in the trigger effect handler
    setters.setShowConfigurationSlider(true);
    if (setters.onConfigure) {
      setters.onConfigure();
    }
  } catch (error: any) {
    logProcessorConfigError('Processor Configure', error);
    // Still open the slider even if API calls fail (only if not already open)
    setters.setShowConfigurationSlider(true);
    if (setters.onConfigure) {
      setters.onConfigure();
    }
  }
};

/**
 * Handle configure for process group
 * This ensures consistent panel opening behavior regardless of context (inside/outside process group)
 * The panel always uses portal rendering (via ReusablePanel fix) for consistent animation
 */
export const handleProcessGroupConfigure = (
  setShowConfigurationSlider: (show: boolean) => void,
  onConfigure?: () => void,
  parentGroupId?: string,
  selectedBoxId?: string,
  isSelected?: boolean,
  isInsideProcessGroupViewingProcessors?: boolean,
  processGroupId?: string
) => {
  // Always open the configuration panel when configure is called
  // This handles both menu clicks and toolbar button clicks
  // The panel will open with consistent behavior due to always using portal rendering
  console.log('[Process Group Configure] Opening configuration panel', {
    parentGroupId,
    selectedBoxId,
    isSelected,
    isInsideProcessGroupViewingProcessors,
    processGroupId
  });
  
  // Open panel immediately - portal rendering ensures consistent behavior
  setShowConfigurationSlider(true);
  if (onConfigure) {
    onConfigure();
  }
};

/**
 * Creates a configure handler function for processors
 */
export const createProcessorConfigureHandler = (
  id: string,
  name: string,
  processorConfigSetters: ProcessorConfigSetters,
  state: Pick<ProcessGroupBoxState, 'setShowConfigurationSlider'>,
  onConfigure?: () => void
): (() => Promise<void>) => {
  return async () => {
    await handleProcessorConfigure(id, name, {
      ...processorConfigSetters,
      setShowConfigurationSlider: state.setShowConfigurationSlider,
      onConfigure,
    });
  };
};

/**
 * Creates a configure handler function for process groups
 */
export const createProcessGroupConfigureHandler = (
  state: Pick<ProcessGroupBoxState, 'setShowConfigurationSlider'>,
  onConfigure?: () => void,
  parentGroupId?: string,
  selectedBoxId?: string,
  isSelected?: boolean,
  isInsideProcessGroupViewingProcessors?: boolean,
  processGroupId?: string
): (() => Promise<void>) => {
  return async () => {
    handleProcessGroupConfigure(state.setShowConfigurationSlider, onConfigure, parentGroupId, selectedBoxId, isSelected, isInsideProcessGroupViewingProcessors, processGroupId);
  };
};

