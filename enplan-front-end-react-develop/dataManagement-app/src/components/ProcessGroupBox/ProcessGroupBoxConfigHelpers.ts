// ProcessGroupBoxConfigHelpers.ts - Helper functions to reduce cognitive complexity

import { nifiApiService } from '../../api/nifi/nifiApiService';
import { mapSchedulingStrategyFromAPI, mapExecutionNodeFromAPI, mapBulletinLevelFromAPI } from './processorConfigUtils';

export interface ProcessorConfigData {
  component?: {
    name?: string;
    config?: {
      comments?: string;
      schedulingStrategy?: string;
      concurrentlySchedulableTaskCount?: number;
      schedulingPeriod?: string;
      executionNode?: string;
      bulletinLevel?: string;
      autoTerminatedRelationships?: string[];
      retriedRelationships?: string[];
      properties?: Record<string, any>;
    };
  };
}

export interface InitialValues {
  configName: string;
  parameterContext: string;
  applyRecursively: boolean;
  executionEngine: string;
  flowFileConcurrency: string;
  defaultFlowFileExpiration: string;
  defaultBackPressureObjectThreshold: string;
  comments: string;
  schedulingStrategy: string;
  concurrentTasks: string;
  runSchedule: string;
  execution: string;
  successTerminate: boolean;
  successRetry: boolean;
  bulletinLevel: string;
  properties: Record<string, string>;
  relationshipsTerminate: Record<string, boolean>;
  relationshipsRetry: Record<string, boolean>;
}

/**
 * Extract properties from processor config
 */
export const extractProcessorProperties = (config: any): Record<string, string> => {
  const extractedProperties: Record<string, string> = {};
  if (config?.properties) {
    for (const [key, value] of Object.entries(config.properties)) {
      extractedProperties[key] = value !== null && value !== undefined ? String(value) : '';
    }
  }
  return extractedProperties;
};

/**
 * Create initial values from processor config
 */
export const createInitialValuesFromProcessorConfig = (
  component: ProcessorConfigData['component'],
  name: string,
  extractedProperties: Record<string, string>
): InitialValues => {
  const config = component?.config;
  
  // Build initial relationships state from API
  const autoTerminated = config?.autoTerminatedRelationships ?? [];
  const retried = config?.retriedRelationships ?? [];
  const relationships = (component as any)?.relationships ?? [];
  
  const relationshipsTerminate: Record<string, boolean> = {};
  const relationshipsRetry: Record<string, boolean> = {};
  
  relationships.forEach((rel: any) => {
    const relName = rel.name;
    relationshipsTerminate[relName] = autoTerminated.includes(relName);
    relationshipsRetry[relName] = retried.includes(relName);
  });
  
  return {
    configName: component?.name ?? name,
    parameterContext: '',
    applyRecursively: false,
    executionEngine: 'Inherited',
    flowFileConcurrency: 'Single Batch Per Node',
    defaultFlowFileExpiration: '0 Sec',
    defaultBackPressureObjectThreshold: '10000',
    comments: config?.comments ?? '',
    schedulingStrategy: config?.schedulingStrategy ? mapSchedulingStrategyFromAPI(config.schedulingStrategy) : 'Timer driven',
    concurrentTasks: config?.concurrentlySchedulableTaskCount !== undefined ? String(config.concurrentlySchedulableTaskCount) : '1',
    runSchedule: config?.schedulingPeriod ?? '0 Sec',
    execution: config?.executionNode ? mapExecutionNodeFromAPI(config.executionNode) : 'All nodes',
    successTerminate: config?.autoTerminatedRelationships?.includes('success') || false,
    successRetry: config?.retriedRelationships?.includes('success') || false,
    bulletinLevel: config?.bulletinLevel ? mapBulletinLevelFromAPI(config.bulletinLevel) : 'WARN',
    properties: { ...extractedProperties },
    relationshipsTerminate,
    relationshipsRetry,
  };
};

/**
 * Load processor configuration
 */
export const loadProcessorConfiguration = async (
  processorId: string
): Promise<{ processorDetails: ProcessorConfigData; processorHistory: any }> => {
  const [processorDetails, processorHistory] = await Promise.all([
    nifiApiService.getProcessor(processorId.trim()),
    nifiApiService.getProcessorHistory(processorId.trim())
  ]);
  return { processorDetails, processorHistory };
};

