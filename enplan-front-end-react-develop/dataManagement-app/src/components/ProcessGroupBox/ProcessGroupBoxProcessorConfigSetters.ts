// Shared processor configuration setters object to eliminate duplication in ProcessGroupBox.tsx
import { ProcessorConfigSetters } from './ProcessGroupBoxSharedSetters';
import { ConfigurationHandlers } from './useProcessGroupBoxConfiguration';

/**
 * Create a processor configuration setters object
 * This eliminates duplication when passing setters to loadProcessorConfig and handleProcessorConfigure
 */
export const createProcessorConfigSetters = (
  configuration: ConfigurationHandlers,
  setters: ProcessorConfigSetters
): ProcessorConfigSetters => {
  return {
    setConfigName: configuration.setConfigName,
    setComments: configuration.setComments,
    setSchedulingStrategy: setters.setSchedulingStrategy,
    setConcurrentTasks: setters.setConcurrentTasks,
    setRunSchedule: setters.setRunSchedule,
    setExecution: setters.setExecution,
    setBulletinLevel: setters.setBulletinLevel,
    setSuccessTerminate: setters.setSuccessTerminate,
    setSuccessRetry: setters.setSuccessRetry,
    setRelationshipsTerminate: setters.setRelationshipsTerminate,
    setRelationshipsRetry: setters.setRelationshipsRetry,
    setProperties: setters.setProperties,
    setInitialValues: setters.setInitialValues,
  };
};


