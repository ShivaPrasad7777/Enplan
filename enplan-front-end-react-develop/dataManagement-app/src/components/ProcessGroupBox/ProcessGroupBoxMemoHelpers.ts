// Helper functions for ProcessGroupBox memoization logic - extracted to reduce cognitive complexity
import { createConfigSetters } from './ProcessGroupBoxConfigSetters';
import { createProcessorConfigSetters } from './ProcessGroupBoxProcessorConfigSetters';
import { createProcessorSetters } from './ProcessGroupBoxProcessorSetters';
import { ConfigurationHandlers } from './useProcessGroupBoxConfiguration';
import { ProcessGroupBoxState } from './useProcessGroupBoxState';

/**
 * Creates config setters
 */
export const createConfigSettersMemo = (
  configuration: ConfigurationHandlers,
  state: ProcessGroupBoxState
) => {
  return createConfigSetters(configuration, state);
};

/**
 * Creates processor setters
 */
export const createProcessorSettersMemo = (state: ProcessGroupBoxState) => {
  return createProcessorSetters({
    setSchedulingStrategy: state.setSchedulingStrategy,
    setConcurrentTasks: state.setConcurrentTasks,
    setRunSchedule: state.setRunSchedule,
    setExecution: state.setExecution,
    setBulletinLevel: state.setBulletinLevel,
    setSuccessTerminate: state.setSuccessTerminate,
    setSuccessRetry: state.setSuccessRetry,
    setRelationshipsTerminate: state.setRelationshipsTerminate,
    setRelationshipsRetry: state.setRelationshipsRetry,
    setProperties: state.setProperties,
    setInitialValues: state.setInitialValues,
  });
};

/**
 * Creates processor config setters
 */
export const createProcessorConfigSettersMemo = (
  configuration: ConfigurationHandlers,
  processorSetters: any
) => {
  return createProcessorConfigSetters(configuration, processorSetters);
};

