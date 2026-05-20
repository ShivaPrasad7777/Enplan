/**
 * Common utilities for setup forms to eliminate duplication
 */

export interface EditDataFetchConfig<T> {
  isEditMode: boolean;
  editProviderId?: string;
  fetchDataFn: () => Promise<any[]>;
  findConfigFn: (configs: any[], providerId: string) => any;
  mapToFormDataFn: (config: any) => T;
  setFormData: (data: T) => void;
  setOriginalFormData?: (data: T) => void;
  setOriginalHasPassword?: (hasPassword: boolean) => void;
  setPasswordChanged?: (changed: boolean) => void;
  setIsFormModified?: (modified: boolean) => void;
  logMessage?: string;
}

/**
 * Common edit data fetch pattern used across setup forms
 * Eliminates duplication in useEffect for edit mode data loading
 */
export const useEditDataFetch = <T>(config: EditDataFetchConfig<T>) => {
  const {
    isEditMode,
    editProviderId,
    fetchDataFn,
    findConfigFn,
    mapToFormDataFn,
    setFormData,
    setOriginalFormData,
    setOriginalHasPassword,
    setPasswordChanged,
    setIsFormModified,
    logMessage = 'Fetched existing configs for edit',
  } = config;

  return async () => {
    if (!isEditMode || !editProviderId) {
      return;
    }

    try {
      const existingConfigs = await fetchDataFn();
      console.log(`${logMessage}: count=`, existingConfigs.length);
      
      const existingConfig = findConfigFn(existingConfigs, editProviderId);
      
      if (existingConfig) {
        const editFormData = mapToFormDataFn(existingConfig);
        
        setFormData(editFormData);
        setOriginalFormData?.(editFormData);
        
        // Handle password-related state if applicable
        if (setOriginalHasPassword && existingConfig.has_password !== undefined) {
          setOriginalHasPassword(!!existingConfig.has_password);
        }
        if (setPasswordChanged) {
          setPasswordChanged(false);
        }
        if (setIsFormModified) {
          setIsFormModified(false);
        }
        
        console.log('Loaded edit data successfully');
      } else {
        console.warn('No existing config found for edit mode with ID:', editProviderId);
      }
    } catch (error) {
      console.error('Error fetching edit data:', error);
    }
  };
};
