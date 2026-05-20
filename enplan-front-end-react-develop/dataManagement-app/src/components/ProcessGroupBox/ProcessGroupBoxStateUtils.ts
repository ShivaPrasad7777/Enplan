// ProcessGroupBoxStateUtils.ts - Common state management utilities to reduce duplication

/**
 * Default configuration values for process groups
 */
export const getDefaultConfigState = (name: string) => ({
  configName: name,
  parameterContext: '',
  applyRecursively: false,
  executionEngine: 'Inherited',
  flowFileConcurrency: 'Single Batch Per Node',
  defaultFlowFileExpiration: '0 Sec',
  defaultBackPressureObjectThreshold: '10000',
  comments: '',
  configTabValue: 0,
});

/**
 * Reset configuration state to defaults
 */
export const resetConfigState = (
  name: string,
  setters: {
    setConfigTabValue: (value: number) => void;
    setConfigName: (value: string) => void;
    setParameterContext: (value: string) => void;
    setApplyRecursively: (value: boolean) => void;
    setExecutionEngine: (value: string) => void;
    setFlowFileConcurrency: (value: string) => void;
    setDefaultFlowFileExpiration: (value: string) => void;
    setDefaultBackPressureObjectThreshold: (value: string) => void;
    setComments: (value: string) => void;
  }
) => {
  const defaults = getDefaultConfigState(name);
  setters.setConfigTabValue(defaults.configTabValue);
  setters.setConfigName(defaults.configName);
  setters.setParameterContext(String(defaults.parameterContext));
  setters.setApplyRecursively(Boolean(defaults.applyRecursively));
  setters.setExecutionEngine(String(defaults.executionEngine));
  setters.setFlowFileConcurrency(String(defaults.flowFileConcurrency));
  setters.setDefaultFlowFileExpiration(String(defaults.defaultFlowFileExpiration));
  setters.setDefaultBackPressureObjectThreshold(String(defaults.defaultBackPressureObjectThreshold));
  setters.setComments(String(defaults.comments));
};

/**
 * Update config name when component name changes
 * Only update when slider first opens, not while user is editing
 */
export const createConfigNameUpdateEffect = (
  showConfigurationSlider: boolean,
  name: string,
  setConfigName: (value: string) => void
) => {
  // Only update config name when slider opens, not continuously
  // This prevents resetting the field while user is typing
  // The effect will run when showConfigurationSlider changes from false to true
  if (showConfigurationSlider) {
    // Use a ref or check if this is the initial load to avoid resetting user input
    // For now, we'll let the loadComponentData handle setting the initial value
    // This effect should only run on initial open, not on every render
  }
};

