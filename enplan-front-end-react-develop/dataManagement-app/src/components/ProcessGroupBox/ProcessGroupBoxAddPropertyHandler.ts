// ProcessGroupBoxAddPropertyHandler.ts - Add property handler for processors
import { nifiApiService } from '../../api/nifi/nifiApiService';

export interface AddPropertyHandlerContext {
  processorId: string;
  propertyName: string;
  setProperties: (updater: (prev: Record<string, string>) => Record<string, string>) => void;
  setShowAddPropertyPanel: (show: boolean) => void;
  setNewPropertyName: (name: string) => void;
}

/**
 * Handle add property for processor
 */
export const handleProcessorAddProperty = async (context: AddPropertyHandlerContext) => {
  try {
    // Call the API to get property descriptors
    console.log('[Add Property] Calling getProcessorPropertyDescriptors for:', {
      processorId: context.processorId,
      propertyName: context.propertyName.trim(),
      sensitive: false
    });
    
    const response = await nifiApiService.getProcessorPropertyDescriptors(
      context.processorId.trim(),
      context.propertyName.trim(),
      false // sensitive = false
    );
    
    console.log('[Add Property] Property descriptors response:', response);
    
    // Add the new property to the properties state
    context.setProperties(prev => ({
      ...prev,
      [context.propertyName.trim()]: '',
    }));
    
    // Close the panel and reset form
    context.setShowAddPropertyPanel(false);
    context.setNewPropertyName('');
  } catch (error) {
    console.error('[Add Property] Failed to add property:', error);
    throw error;
  }
};

