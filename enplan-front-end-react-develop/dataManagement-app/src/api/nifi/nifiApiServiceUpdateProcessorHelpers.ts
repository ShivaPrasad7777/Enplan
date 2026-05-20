// Helper functions for updateProcessor to reduce cognitive complexity

/**
 * Normalize time format strings (e.g., "30 secs" -> "30 sec")
 */
export const normalizeTimeFormat = (value: string): string => {
  let normalized = value.replace(/Secs?/gi, 'sec');
  normalized = normalized.replace(/\bsecs\b/gi, 'sec');
  return normalized;
};

/**
 * Clean and normalize a property value
 */
export const cleanPropertyValue = (value: any): any => {
  if (value === '' || (typeof value === 'string' && value.trim() === '')) {
    return null;
  }
  if (typeof value === 'string') {
    return normalizeTimeFormat(value);
  }
  return value;
};

/**
 * Clean and normalize new properties
 */
export const cleanNewProperties = (newProperties: Record<string, any>): Record<string, any> => {
  const cleaned: Record<string, any> = {};
  for (const [key, value] of Object.entries(newProperties)) {
    cleaned[key] = cleanPropertyValue(value);
  }
  return cleaned;
};

/**
 * Clean and normalize final properties
 */
export const cleanFinalProperties = (properties: Record<string, any>): Record<string, any> => {
  const cleaned: Record<string, any> = {};
  for (const [key, value] of Object.entries(properties)) {
    cleaned[key] = cleanPropertyValue(value);
  }
  return cleaned;
};

/**
 * Fields that should be excluded from processor config updates
 */
const EXCLUDED_FIELDS = [
  'statsLastRefreshed',
  'validationStatus',
  'validationErrors',
  'descriptors',
  'lossTolerant',
  'defaultConcurrentTasks',
  'defaultSchedulingPeriod',
  'retryCount',
  'backoffMechanism',
  'maxBackoffPeriod',
  'runDurationMillis'
];

/**
 * Filter excluded fields from existing config
 */
export const filterExcludedFields = (existingConfig: any): any => {
  const filtered: any = {};
  for (const key in existingConfig) {
    if (existingConfig[key] !== undefined && !EXCLUDED_FIELDS.includes(key)) {
      filtered[key] = existingConfig[key];
    }
  }
  return filtered;
};

/**
 * Remove invalid fields from merged config
 */
export const removeInvalidFields = (mergedConfig: any): void => {
  const invalidFields = [
    'descriptors',
    'lossTolerant',
    'defaultConcurrentTasks',
    'defaultSchedulingPeriod',
    'retryCount',
    'backoffMechanism',
    'maxBackoffPeriod',
    'runDurationMillis',
    'statsLastRefreshed',
    'validationStatus',
    'validationErrors'
  ];
  for (const field of invalidFields) {
    if (mergedConfig[field] !== undefined) {
      delete mergedConfig[field];
    }
  }
};

/**
 * Normalize and set a config field value if valid
 */
export const setConfigFieldIfValid = (mergedConfig: any, key: string, value: any, normalize = false): void => {
  if (value === undefined || value === null) return;
  const stringValue = String(value);
  if (stringValue.trim() === '') return;
  mergedConfig[key] = normalize ? normalizeTimeFormat(stringValue) : value;
};

/**
 * Set concurrentlySchedulableTaskCount if valid
 */
export const setConcurrentlySchedulableTaskCount = (mergedConfig: any, value: any): void => {
  if (value === undefined || value === null) return;
  const taskCount = typeof value === 'number' 
    ? value 
    : parseInt(String(value), 10);
  if (!isNaN(taskCount) && taskCount > 0) {
    mergedConfig.concurrentlySchedulableTaskCount = taskCount;
  }
};

/**
 * Update config fields from new config values
 */
export const updateConfigFields = (mergedConfig: any, config: any): void => {
  setConfigFieldIfValid(mergedConfig, 'penaltyDuration', config.penaltyDuration, true);
  setConfigFieldIfValid(mergedConfig, 'yieldDuration', config.yieldDuration, true);
  setConfigFieldIfValid(mergedConfig, 'bulletinLevel', config.bulletinLevel);
  setConfigFieldIfValid(mergedConfig, 'schedulingStrategy', config.schedulingStrategy);
  setConcurrentlySchedulableTaskCount(mergedConfig, config.concurrentlySchedulableTaskCount);
  setConfigFieldIfValid(mergedConfig, 'schedulingPeriod', config.schedulingPeriod, true);
  setConfigFieldIfValid(mergedConfig, 'executionNode', config.executionNode);
  
  if (config.autoTerminatedRelationships !== undefined) {
    mergedConfig.autoTerminatedRelationships = Array.isArray(config.autoTerminatedRelationships) 
      ? config.autoTerminatedRelationships 
      : [];
  }
  if (config.retriedRelationships !== undefined) {
    mergedConfig.retriedRelationships = Array.isArray(config.retriedRelationships) 
      ? config.retriedRelationships 
      : [];
  }
};

/**
 * Ensure properties is a valid object
 */
export const ensurePropertiesObject = (mergedConfig: any): void => {
  if (!mergedConfig.properties || typeof mergedConfig.properties !== 'object') {
    mergedConfig.properties = {};
  }
};

/**
 * Normalize concurrentlySchedulableTaskCount if it's a string
 */
export const normalizeTaskCountIfString = (mergedConfig: any): void => {
  if (mergedConfig.concurrentlySchedulableTaskCount !== undefined && typeof mergedConfig.concurrentlySchedulableTaskCount === 'string') {
    const taskCount = parseInt(mergedConfig.concurrentlySchedulableTaskCount, 10);
    mergedConfig.concurrentlySchedulableTaskCount = (!isNaN(taskCount) && taskCount > 0) ? taskCount : 1;
  }
};

/**
 * Validate processor name
 */
export const validateProcessorName = (processorName: string | undefined | null): void => {
  if (!processorName || processorName.trim() === '') {
    throw new Error('Processor name is required and cannot be empty');
  }
};

/**
 * Validate and get revision version
 */
export const validateRevisionVersion = (processor: any): number => {
  const revisionVersion = processor.revision?.version ?? 0;
  if (typeof revisionVersion !== 'number' || revisionVersion < 0) {
    throw new Error(`Invalid revision version: ${revisionVersion}`);
  }
  return revisionVersion;
};

