// Custom hook to extract render logic and reduce cognitive complexity in ProcessGroupBox.tsx
import { useMemo } from 'react';

/**
 * Hook to determine if apply button should be disabled
 * This extracts complex conditional logic from the component
 */
export const useApplyButtonState = (
  isProcessor: boolean,
  configName: string,
  executionEngine: string | undefined,
  flowFileConcurrency: string | undefined,
  defaultFlowFileExpiration: string,
  defaultBackPressureObjectThreshold: string,
  hasValuesChanged: boolean
) => {
  return useMemo(() => {
    const hasMandatoryFieldsFilled = 
      configName.trim() && 
      executionEngine?.trim() && 
      flowFileConcurrency?.trim() && 
      defaultFlowFileExpiration.trim() && 
      defaultBackPressureObjectThreshold.trim();
    
    // Apply button is disabled if:
    // - For process groups: mandatory fields are not filled OR no changes have been made
    // - For processors: only if no changes have been made (any field change enables the button)
    return isProcessor 
      ? !hasValuesChanged  // For processors, enable if any field changes
      : (!hasMandatoryFieldsFilled || !hasValuesChanged); // For process groups, check mandatory fields
  }, [isProcessor, configName, executionEngine, flowFileConcurrency, defaultFlowFileExpiration, defaultBackPressureObjectThreshold, hasValuesChanged]);
};



