// ProcessGroupBoxAddPropertyHandlers.ts - Add property handlers for processors and process groups
import { handleProcessorAddProperty } from './ProcessGroupBoxAddPropertyHandler';

export interface AddPropertyContext {
  newPropertyName: string;
  isProcessor: boolean;
  processorId: string;
  setProperties: (updater: (prev: Record<string, string>) => Record<string, string>) => void;
  setShowAddPropertyPanel: (show: boolean) => void;
  setNewPropertyName: (name: string) => void;
  setNewPropertySensitiveValue: (value: 'Yes' | 'No') => void;
}

/**
 * Handle add property for processor
 */
export const handleAddPropertyForProcessor = async (context: AddPropertyContext) => {
  await handleProcessorAddProperty({
    processorId: context.processorId,
    propertyName: context.newPropertyName,
    setProperties: context.setProperties,
    setShowAddPropertyPanel: context.setShowAddPropertyPanel,
    setNewPropertyName: context.setNewPropertyName,
  });
  context.setNewPropertySensitiveValue('No');
};

/**
 * Handle add property for process group
 */
export const handleAddPropertyForProcessGroup = (context: AddPropertyContext) => {
  // For non-processors, just add the property without API call
  context.setProperties(prev => ({
    ...prev,
    [context.newPropertyName.trim()]: '',
  }));
  context.setShowAddPropertyPanel(false);
  context.setNewPropertyName('');
  context.setNewPropertySensitiveValue('No');
};

