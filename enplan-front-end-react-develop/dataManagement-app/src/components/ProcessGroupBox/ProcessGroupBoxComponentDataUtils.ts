// ProcessGroupBoxComponentDataUtils.ts - Common component data loading utilities

import { mapExecutionEngineFromAPI, mapFlowFileConcurrencyFromAPI, loadParameterContext } from './processGroupUtils';
import { createInitialValuesFromComponent } from './processGroupConfigUtils';

// Track if user has started editing to prevent overwriting their input
// Simple flag per component - if user has edited ANY field, don't overwrite
let userHasEdited: { [key: string]: boolean } = {};

/**
 * Mark that user has started editing (called on first onChange)
 */
export const markUserHasEdited = (componentId: string) => {
  userHasEdited[componentId] = true;
};

/**
 * Check if user has started editing
 */
export const hasUserEdited = (componentId: string): boolean => {
  return userHasEdited[componentId] ?? false;
};

/**
 * Clear editing flag for a component (when panel closes or component changes)
 */
export const clearEditingFlag = (componentId: string) => {
  delete userHasEdited[componentId];
};

/**
 * Load component data into state setters
 * Only updates if user hasn't started editing yet
 */
export const loadComponentDataIntoState = (
  component: any,
  name: string,
  setters: {
    setConfigName: (value: string) => void;
    setComments: (value: string) => void;
    setExecutionEngine: (value: string) => void;
    setFlowFileConcurrency: (value: string) => void;
    setDefaultFlowFileExpiration: (value: string) => void;
    setDefaultBackPressureObjectThreshold: (value: string) => void;
    setParameterContext: (value: string) => void;
    setInitialValues: (values: any) => void;
  },
  componentId?: string
) => {
  const id = componentId ?? 'default';
  
  // If user has already started editing, don't overwrite their input
  if (hasUserEdited(id)) {
    console.log('[Load Component Data] User has edited fields, skipping load to preserve input for component:', id);
    // Still update initial values (used for reset functionality)
    setters.setInitialValues(createInitialValuesFromComponent(component, name));
    return;
  }
  
  // User hasn't edited yet, safe to load all values
  if (component.name) {
    setters.setConfigName(component.name);
  }
  
  setters.setComments(component.comments ?? '');
  
  if (component.executionEngine) {
    setters.setExecutionEngine(mapExecutionEngineFromAPI(component.executionEngine));
  }
  
  if (component.flowfileConcurrency) {
    setters.setFlowFileConcurrency(mapFlowFileConcurrencyFromAPI(component.flowfileConcurrency));
  }
  
  if (component.defaultFlowFileExpiration) {
    setters.setDefaultFlowFileExpiration(component.defaultFlowFileExpiration);
  }
  
  if (component.defaultBackPressureObjectThreshold !== undefined) {
    setters.setDefaultBackPressureObjectThreshold(String(component.defaultBackPressureObjectThreshold));
  }
  
  const loadedParameterContext = loadParameterContext(component.parameterContext);
  setters.setParameterContext(loadedParameterContext);
  
  // Store initial values after loading all data
  setters.setInitialValues(createInitialValuesFromComponent(component, name));
};

