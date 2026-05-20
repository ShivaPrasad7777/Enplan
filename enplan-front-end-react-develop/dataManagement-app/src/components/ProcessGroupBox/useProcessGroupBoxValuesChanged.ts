// Custom hook to extract values changed checking logic and reduce cognitive complexity
import { useMemo } from 'react';
import {
  checkProcessorValuesChanged,
  checkProcessGroupValuesChanged,
  checkProcessorSpecificValuesChanged,
  checkPropertiesChanged,
} from './ProcessGroupBoxComplexityHelpers';

export interface ValuesChangedContext {
  initialValues: any;
  isProcessor: boolean;
  configName: string;
  name: string;
  schedulingStrategy: string;
  concurrentTasks: string;
  runSchedule: string;
  execution: string;
  successTerminate: boolean;
  successRetry: boolean;
  relationshipsTerminate: Record<string, boolean>;
  relationshipsRetry: Record<string, boolean>;
  bulletinLevel: string;
  properties: Record<string, string>;
  comments: string;
  parameterContext: string;
  applyRecursively: boolean;
  executionEngine: string;
  flowFileConcurrency: string;
  defaultFlowFileExpiration: string;
  defaultBackPressureObjectThreshold: string;
}

/**
 * Hook to check if values have changed from initial values
 * This extracts complex conditional logic from the component
 */
export const useProcessGroupBoxValuesChanged = (context: ValuesChangedContext): boolean => {
  const {
    initialValues,
    isProcessor,
    configName,
    name,
    schedulingStrategy,
    concurrentTasks,
    runSchedule,
    execution,
    successTerminate,
    successRetry,
    relationshipsTerminate,
    relationshipsRetry,
    bulletinLevel,
    properties,
    comments,
    parameterContext,
    applyRecursively,
    executionEngine,
    flowFileConcurrency,
    defaultFlowFileExpiration,
    defaultBackPressureObjectThreshold,
  } = context;

  return useMemo(() => {
    if (!initialValues) {
      // If no initial values set yet, check if any fields have values (indicating they've been set)
      if (isProcessor) {
        return checkProcessorValuesChanged({
          configName,
          name,
          schedulingStrategy,
          concurrentTasks,
          runSchedule,
          execution,
          successTerminate,
          successRetry,
          properties,
          comments
        });
      }
      return false;
    }
    
    // Check process group fields
    const processGroupChanged = checkProcessGroupValuesChanged({
      configName,
      parameterContext,
      applyRecursively,
      executionEngine,
      flowFileConcurrency,
      defaultFlowFileExpiration,
      defaultBackPressureObjectThreshold,
      comments,
      initialValues
    });
    
    // If it's a processor, also check processor-specific fields
    if (isProcessor) {
      const processorChanged = checkProcessorSpecificValuesChanged(
        {
          schedulingStrategy,
          concurrentTasks,
          runSchedule,
          execution,
          successTerminate,
          successRetry,
          relationshipsTerminate,
          relationshipsRetry,
          bulletinLevel,
        },
        initialValues
      );
      
      const propertiesChanged = checkPropertiesChanged(properties, initialValues.properties);
      
      return processGroupChanged || processorChanged || propertiesChanged;
    }
    
    return processGroupChanged;
  }, [
    initialValues,
    isProcessor,
    configName,
    name,
    schedulingStrategy,
    concurrentTasks,
    runSchedule,
    execution,
    successTerminate,
    successRetry,
    relationshipsTerminate,
    relationshipsRetry,
    bulletinLevel,
    properties,
    comments,
    parameterContext,
    applyRecursively,
    executionEngine,
    flowFileConcurrency,
    defaultFlowFileExpiration,
    defaultBackPressureObjectThreshold,
  ]);
};



