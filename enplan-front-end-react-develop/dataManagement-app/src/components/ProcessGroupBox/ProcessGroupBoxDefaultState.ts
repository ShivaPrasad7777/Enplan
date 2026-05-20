// ProcessGroupBoxDefaultState.ts - Default state values to reduce duplication

/**
 * Default processor scheduling state values
 */
export const DEFAULT_PROCESSOR_SCHEDULING_STATE: {
  schedulingStrategy: string;
  concurrentTasks: string;
  runSchedule: string;
  execution: string;
} = {
  schedulingStrategy: 'Timer driven',
  concurrentTasks: '1',
  runSchedule: '0 Sec',
  execution: 'All nodes',
};

/**
 * Default processor-specific settings state values
 */
export const DEFAULT_PROCESSOR_SETTINGS_STATE: {
  penaltyDuration: string;
  yieldDuration: string;
  bulletinLevel: string;
} = {
  penaltyDuration: '30 Sec',
  yieldDuration: '1 Sec',
  bulletinLevel: 'WARN',
};

/**
 * Default configuration form state values
 */
export const DEFAULT_CONFIG_FORM_STATE: {
  parameterContext: string;
  applyRecursively: boolean;
  executionEngine: string;
  flowFileConcurrency: string;
  defaultFlowFileExpiration: string;
  defaultBackPressureObjectThreshold: string;
  comments: string;
} = {
  parameterContext: '',
  applyRecursively: false,
  executionEngine: 'Inherited',
  flowFileConcurrency: 'Single Batch Per Node',
  defaultFlowFileExpiration: '0 Sec',
  defaultBackPressureObjectThreshold: '10000',
  comments: '',
};

/**
 * Default processor properties state
 */
export const DEFAULT_PROCESSOR_PROPERTIES: Record<string, string> = {
  'Input Directory': '',
  'File Filter': '[^.].*',
  'Path Filter': '',
  'Batch Size': '10',
  'Keep Source File': 'False',
  'Recurse Subdirectories': 'True',
  'Polling Interval': '0 sec',
  'Ignore Hidden Files': 'True',
  'Minimum File Age': '0 sec',
  'Maximum File Age': '',
  'Minimum File Size': '0 B',
  'Maximum File Size': '',
};

/**
 * Default processor relationships state values
 */
export const DEFAULT_PROCESSOR_RELATIONSHIPS_STATE: {
  successTerminate: boolean;
  successRetry: boolean;
  failureTerminate: boolean;
  failureRetry: boolean;
  retryTerminate: boolean;
  retryRetry: boolean;
} = {
  successTerminate: true,
  successRetry: true,
  failureTerminate: false,
  failureRetry: false,
  retryTerminate: false,
  retryRetry: false,
};

