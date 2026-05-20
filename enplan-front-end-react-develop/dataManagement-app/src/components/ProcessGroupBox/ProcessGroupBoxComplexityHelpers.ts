// Helper functions to reduce cognitive complexity in ProcessGroupBox.tsx

/**
 * Processor values context for change detection
 */
export interface ProcessorValuesContext {
  configName: string;
  name: string;
  schedulingStrategy: string;
  concurrentTasks: string;
  runSchedule: string;
  execution: string;
  successTerminate: boolean;
  successRetry: boolean;
  properties: Record<string, string>;
  comments: string;
}

/**
 * Checks if values have changed from initial values for processors
 */
export const checkProcessorValuesChanged = (context: ProcessorValuesContext): boolean => {
  const {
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
  } = context;
  
  return configName !== name || 
         schedulingStrategy !== 'Timer driven' ||
         concurrentTasks !== '1' ||
         runSchedule !== '0 Sec' ||
         execution !== 'All nodes' ||
         !successTerminate ||
         !successRetry ||
         Object.keys(properties).length > 0 ||
         comments.trim() !== '';
};

/**
 * Process group values context for change detection
 */
export interface ProcessGroupValuesContext {
  configName: string;
  parameterContext: string;
  applyRecursively: boolean;
  executionEngine: string;
  flowFileConcurrency: string;
  defaultFlowFileExpiration: string;
  defaultBackPressureObjectThreshold: string;
  comments: string;
  initialValues: {
    configName: string;
    parameterContext: string;
    applyRecursively: boolean;
    executionEngine: string;
    flowFileConcurrency: string;
    defaultFlowFileExpiration: string;
    defaultBackPressureObjectThreshold: string;
    comments: string;
  };
}

/**
 * Checks if process group values have changed
 */
export const checkProcessGroupValuesChanged = (context: ProcessGroupValuesContext): boolean => {
  const {
    configName,
    parameterContext,
    applyRecursively,
    executionEngine,
    flowFileConcurrency,
    defaultFlowFileExpiration,
    defaultBackPressureObjectThreshold,
    comments,
    initialValues
  } = context;
  
  return configName !== initialValues.configName ||
         parameterContext !== initialValues.parameterContext ||
         applyRecursively !== initialValues.applyRecursively ||
         executionEngine !== initialValues.executionEngine ||
         flowFileConcurrency !== initialValues.flowFileConcurrency ||
         defaultFlowFileExpiration.trim() !== initialValues.defaultFlowFileExpiration.trim() ||
         defaultBackPressureObjectThreshold.trim() !== initialValues.defaultBackPressureObjectThreshold.trim() ||
         comments !== initialValues.comments;
};

/**
 * Checks if processor-specific values have changed
 */
interface ProcessorConfigValues {
  schedulingStrategy: string;
  concurrentTasks: string;
  runSchedule: string;
  execution: string;
  successTerminate: boolean;
  successRetry: boolean;
  relationshipsTerminate: Record<string, boolean>;
  relationshipsRetry: Record<string, boolean>;
  bulletinLevel: string;
}

interface ProcessorConfigInitialValues {
  schedulingStrategy?: string;
  concurrentTasks?: string;
  runSchedule?: string;
  execution?: string;
  successTerminate?: boolean;
  successRetry?: boolean;
  relationshipsTerminate?: Record<string, boolean>;
  relationshipsRetry?: Record<string, boolean>;
  bulletinLevel?: string;
}

export const checkProcessorSpecificValuesChanged = (
  config: ProcessorConfigValues,
  initialValues: ProcessorConfigInitialValues
): boolean => {
  const { schedulingStrategy, concurrentTasks, runSchedule, execution, successTerminate, successRetry, relationshipsTerminate, relationshipsRetry, bulletinLevel } = config;
  
  // Check basic fields
  const basicFieldsChanged = 
    (initialValues.schedulingStrategy !== undefined && schedulingStrategy !== initialValues.schedulingStrategy) ||
    (initialValues.concurrentTasks !== undefined && concurrentTasks !== initialValues.concurrentTasks) ||
    (initialValues.runSchedule !== undefined && runSchedule !== initialValues.runSchedule) ||
    (initialValues.execution !== undefined && execution !== initialValues.execution) ||
    (initialValues.successTerminate !== undefined && successTerminate !== initialValues.successTerminate) ||
    (initialValues.successRetry !== undefined && successRetry !== initialValues.successRetry) ||
    (initialValues.bulletinLevel !== undefined && bulletinLevel !== initialValues.bulletinLevel);
  
  // Check dynamic relationships
  let relationshipsChanged = false;
  if (initialValues.relationshipsTerminate && initialValues.relationshipsRetry) {
    relationshipsChanged = 
      JSON.stringify(relationshipsTerminate) !== JSON.stringify(initialValues.relationshipsTerminate) ||
      JSON.stringify(relationshipsRetry) !== JSON.stringify(initialValues.relationshipsRetry);
  }
  
  return basicFieldsChanged || relationshipsChanged;
};

/**
 * Checks if properties have changed
 */
export const checkPropertiesChanged = (
  properties: Record<string, string>,
  initialProperties?: Record<string, string>
): boolean => {
  if (initialProperties) {
    return JSON.stringify(properties) !== JSON.stringify(initialProperties);
  }
  return Object.keys(properties).length > 0;
};

