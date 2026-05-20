// Effect utility functions for ProcessGroupBox - extracted to reduce duplication
import { ProcessGroupBoxState } from './useProcessGroupBoxState';
import { resetConfigState } from './ProcessGroupBoxStateUtils';
import { loadProcessorConfig, loadProcessGroupConfig } from './ProcessGroupBoxConfigurationLoaders';

// Module-level flag to track if apply was successful (to skip form reset)
let applySuccessfulFlag: { [key: string]: boolean } = {};

/**
 * Handles configuration slider state changes
 */
export const handleConfigurationSliderChange = (
  onConfigurationSliderStateChange: ((isOpen: boolean) => void) | undefined,
  state: ProcessGroupBoxState,
  name: string,
  configSetters: any,
  isProcessor: boolean,
  skipReset?: boolean, // Flag to skip reset (e.g., after successful apply)
  componentId?: string // Component ID to track apply success
) => {
  if (onConfigurationSliderStateChange) {
    onConfigurationSliderStateChange(state.showConfigurationSlider);
  }

  // Reset configuration form when slider closes, unless apply was successful
  // After successful apply, we don't reset - the form state already contains saved values
  const id = componentId ?? 'default';
  const shouldSkipReset = (skipReset ?? false) || (applySuccessfulFlag[id] ?? false);
  
  // Clear editing flag when slider closes
  if (!state.showConfigurationSlider) {
    const { clearEditingFlag } = require('./ProcessGroupBoxComponentDataUtils');
    clearEditingFlag(id);
  }
  
  if (!state.showConfigurationSlider && !shouldSkipReset) {
    if (isProcessor) {
      // For processors, reset processor-specific state
      state.setSchedulingStrategy('TIMER_DRIVEN');
      state.setConcurrentTasks('1');
      state.setRunSchedule('0 sec');
      state.setExecution('all-nodes');
      state.setBulletinLevel('WARN');
      state.setSuccessTerminate(false);
      state.setSuccessRetry(false);
    } else {
      // For process groups, reset config state
      resetConfigState(name, configSetters);
    }
    state.setProperties({});
  }
  
  // Clear the flag after using it
  if (!state.showConfigurationSlider && applySuccessfulFlag[id]) {
    delete applySuccessfulFlag[id];
  }
};

/**
 * Mark apply as successful for a component (to skip form reset)
 */
export const markApplySuccessful = (componentId: string) => {
  applySuccessfulFlag[componentId] = true;
};

/**
 * Handles loading configuration when slider opens
 */
export const handleLoadConfiguration = (
  state: ProcessGroupBoxState,
  id: string,
  name: string,
  isProcessor: boolean,
  processorConfigSetters: any,
  loadComponentData: (component: any) => void
) => {
  if (!state.showConfigurationSlider) {
    return;
  }

  if (isProcessor) {
    loadProcessorConfig(id, name, {
      ...processorConfigSetters,
      loadComponentData,
    });
  } else {
    loadProcessGroupConfig(id, name, {
      setInitialValues: state.setInitialValues,
      loadComponentData,
    });
  }
};

