// ProcessGroupBoxConfigurationLoaders.ts - Configuration loading functions to reduce complexity
import { nifiApiService } from '../../api/nifi/nifiApiService';
import { getDefaultConfigValues } from './processGroupConfigUtils';
import { loadAndApplyProcessorConfig, ProcessorConfigSetters } from './ProcessGroupBoxProcessorConfigLoader';
import { logProcessGroupConfigError } from './ProcessGroupBoxErrorUtils';

export interface ProcessGroupConfigSetters {
  setInitialValues: (values: any) => void;
  loadComponentData: (component: any) => void;
}

// Re-export ProcessorConfigSetters for backward compatibility
export type { ProcessorConfigSetters };

/**
 * Load processor configuration
 */
export const loadProcessorConfig = async (
  processorId: string,
  name: string,
  setters: ProcessorConfigSetters
): Promise<void> => {
  await loadAndApplyProcessorConfig(processorId, name, setters, 'Load Configuration');
};

/**
 * Load process group configuration
 */
export const loadProcessGroupConfig = async (
  processGroupId: string,
  name: string,
  setters: ProcessGroupConfigSetters
) => {
  try {
    console.log('Loading process group configuration for:', processGroupId);
    const processGroup = await nifiApiService.getProcessGroup(processGroupId);
    
    if (processGroup?.component) {
      setters.loadComponentData(processGroup.component);
    }
  } catch (error: any) {
    logProcessGroupConfigError('Load Configuration', error);
    // On error, keep default values and set initial values to defaults
    setters.setInitialValues(getDefaultConfigValues(name));
  }
};

