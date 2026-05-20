// Helper functions for ProcessGroupBox context creation - extracted to reduce cognitive complexity
import { ValuesChangedContext } from './useProcessGroupBoxValuesChanged';
import { ProcessGroupBoxState } from './useProcessGroupBoxState';
import { ConfigurationHandlers } from './useProcessGroupBoxConfiguration';

/**
 * Creates values changed context
 */
export const createValuesChangedContext = (
  state: ProcessGroupBoxState,
  isProcessor: boolean,
  configName: string,
  name: string,
  configuration: ConfigurationHandlers
): ValuesChangedContext => {
  return {
    initialValues: state.initialValues,
    isProcessor,
    configName,
    name,
    schedulingStrategy: state.schedulingStrategy,
    concurrentTasks: state.concurrentTasks,
    runSchedule: state.runSchedule,
    execution: state.execution,
    successTerminate: state.successTerminate,
    successRetry: state.successRetry,
    relationshipsTerminate: state.relationshipsTerminate,
    relationshipsRetry: state.relationshipsRetry,
    bulletinLevel: state.bulletinLevel,
    properties: state.properties,
    comments: configuration.comments,
    parameterContext: configuration.parameterContext,
    applyRecursively: configuration.applyRecursively,
    executionEngine: configuration.executionEngine,
    flowFileConcurrency: configuration.flowFileConcurrency,
    defaultFlowFileExpiration: configuration.defaultFlowFileExpiration,
    defaultBackPressureObjectThreshold: configuration.defaultBackPressureObjectThreshold,
  };
};

