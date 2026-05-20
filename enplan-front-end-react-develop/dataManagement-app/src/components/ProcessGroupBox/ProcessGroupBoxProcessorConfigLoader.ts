// Shared processor configuration loading logic to eliminate duplication
import { mapSchedulingStrategyFromAPI, mapExecutionNodeFromAPI, mapBulletinLevelFromAPI } from './processorConfigUtils';
import { extractProcessorProperties, createInitialValuesFromProcessorConfig, loadProcessorConfiguration } from './ProcessGroupBoxConfigHelpers';
import { logProcessorConfigError } from './ProcessGroupBoxErrorUtils';

export interface ProcessorConfigSetters {
  setConfigName: (value: string) => void;
  setComments: (value: string) => void;
  setSchedulingStrategy: (value: string) => void;
  setConcurrentTasks: (value: string) => void;
  setRunSchedule: (value: string) => void;
  setExecution: (value: string) => void;
  setBulletinLevel: (value: string) => void;
  setSuccessTerminate: (value: boolean) => void;
  setSuccessRetry: (value: boolean) => void;
  setProperties: (value: Record<string, string>) => void;
  setInitialValues: (values: any) => void;
  setRelationshipsTerminate: (value: Record<string, boolean>) => void;
  setRelationshipsRetry: (value: Record<string, boolean>) => void;
}

/**
 * Shared function to load and apply processor configuration
 * This eliminates duplication between loadProcessorConfig and handleProcessorConfigure
 */
export const loadAndApplyProcessorConfig = async (
  processorId: string,
  name: string,
  setters: ProcessorConfigSetters,
  context: string = 'Processor Configuration'
): Promise<void> => {
  try {
    console.log(`[${context}] Loading processor configuration for:`, processorId);
    const { processorDetails } = await loadProcessorConfiguration(processorId);
    
    console.log(`[${context}] Processor details received:`, processorDetails);
    
    const component = processorDetails?.component;
    const config = component?.config;
    
    // Extract and set processor name
    if (component?.name) {
      setters.setConfigName(component.name);
    }
    
    // Extract and set comments
    if (config?.comments !== undefined) {
      setters.setComments(config.comments ?? '');
    }
    
    // Extract scheduling fields
    if (config?.schedulingStrategy) {
      setters.setSchedulingStrategy(mapSchedulingStrategyFromAPI(config.schedulingStrategy));
    }
    if (config?.concurrentlySchedulableTaskCount !== undefined) {
      setters.setConcurrentTasks(String(config.concurrentlySchedulableTaskCount));
    }
    if (config?.schedulingPeriod) {
      setters.setRunSchedule(config.schedulingPeriod);
    }
    if (config?.executionNode) {
      setters.setExecution(mapExecutionNodeFromAPI(config.executionNode));
    }
    
    // Extract bulletin level
    if (config?.bulletinLevel) {
      setters.setBulletinLevel(mapBulletinLevelFromAPI(config.bulletinLevel));
    }
    
    // Extract relationships
    const autoTerminated = config?.autoTerminatedRelationships ?? [];
    const retried = config?.retriedRelationships ?? [];
    const relationships = component?.relationships ?? [];
    
    // Build dynamic relationships state from all available relationships
    const relationshipsTerminate: Record<string, boolean> = {};
    const relationshipsRetry: Record<string, boolean> = {};
    
    relationships.forEach((rel: any) => {
      const relName = rel.name;
      relationshipsTerminate[relName] = autoTerminated.includes(relName);
      relationshipsRetry[relName] = retried.includes(relName);
    });
    
    // Set the dynamic relationships state
    setters.setRelationshipsTerminate(relationshipsTerminate);
    setters.setRelationshipsRetry(relationshipsRetry);
    
    // Also set legacy success-specific state for backward compatibility
    setters.setSuccessTerminate(autoTerminated.includes('success'));
    setters.setSuccessRetry(retried.includes('success'));
    
    // Extract properties from processor details
    const extractedProperties = extractProcessorProperties(config);
    console.log(`[${context}] Extracted properties:`, extractedProperties);
    setters.setProperties(extractedProperties);
    
    // Set initial values for change detection
    const initialValues = createInitialValuesFromProcessorConfig(component, name, extractedProperties);
    setters.setInitialValues(initialValues);
  } catch (error: any) {
    logProcessorConfigError(context, error);
    throw error;
  }
};


