// Shared configuration setters object to eliminate duplication in ProcessGroupBox.tsx
import { ConfigurationHandlers } from './useProcessGroupBoxConfiguration';
import { ProcessGroupBoxState } from './useProcessGroupBoxState';

/**
 * Create a configuration setters object from configuration handlers and state
 * This eliminates duplication of the pattern: { setConfigName: configuration.setConfigName, ... }
 */
export const createConfigSetters = (
  configuration: ConfigurationHandlers,
  state: ProcessGroupBoxState
) => {
  return {
    setConfigTabValue: state.setConfigTabValue,
    setConfigName: configuration.setConfigName,
    setParameterContext: configuration.setParameterContext,
    setApplyRecursively: configuration.setApplyRecursively,
    setExecutionEngine: configuration.setExecutionEngine,
    setFlowFileConcurrency: configuration.setFlowFileConcurrency,
    setDefaultFlowFileExpiration: configuration.setDefaultFlowFileExpiration,
    setDefaultBackPressureObjectThreshold: configuration.setDefaultBackPressureObjectThreshold,
    setComments: configuration.setComments,
  };
};


