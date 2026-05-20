/**
 * Common form input handling utilities
 * Extracts form input change patterns used across multiple components
 */

export type ValidationErrors = Record<string, string>;
export type FormDataType = Record<string, any>;

/**
 * Creates a standardized input change handler
 */
export const createInputChangeHandler = <T extends FormDataType>(
  setFormData: React.Dispatch<React.SetStateAction<T>>,
  setIsFormModified: React.Dispatch<React.SetStateAction<boolean>>,
  setIsValidationSuccessful: React.Dispatch<React.SetStateAction<boolean>>,
  setValidationErrors: React.Dispatch<React.SetStateAction<ValidationErrors>>,
  originalFormData?: T | null
) => {
  return (field: keyof T, value: string) => {
    setFormData(prev => {
      const newData = { ...prev, [field]: value };
      
      // Check if form is modified compared to original
      if (originalFormData) {
        const isModified = JSON.stringify(newData) !== JSON.stringify(originalFormData);
        setIsFormModified(isModified);
      } else {
        setIsFormModified(true);
      }
      
      return newData;
    });
    
    // Reset validation state
    setIsValidationSuccessful(false);
    
    // Clear validation error for this field
    setValidationErrors(prev => {
      if (prev[field as string]) {
        const newErrors = { ...prev };
        delete newErrors[field as string];
        return newErrors;
      }
      return prev;
    });
  };
};

/**
 * Creates a password change handler with additional tracking
 */
export const createPasswordChangeHandler = <T extends FormDataType>(
  setFormData: React.Dispatch<React.SetStateAction<T>>,
  setPasswordChanged: React.Dispatch<React.SetStateAction<boolean>>,
  setIsValidationSuccessful: React.Dispatch<React.SetStateAction<boolean>>,
  setValidationErrors: React.Dispatch<React.SetStateAction<ValidationErrors>>,
  passwordField: keyof T = 'password' as keyof T
) => {
  return (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordChanged(true);
    const value = e.target.value ?? '';
    
    setFormData(prev => ({ ...prev, [passwordField]: value }));
    setIsValidationSuccessful(false);
    
    // Clear validation error for password field
    setValidationErrors(prev => {
      if (prev[passwordField as string]) {
        const newErrors = { ...prev };
        delete newErrors[passwordField as string];
        return newErrors;
      }
      return prev;
    });
  };
};

/**
 * Common validation error clearing utility
 */
export const clearValidationError = (
  field: string,
  setValidationErrors: React.Dispatch<React.SetStateAction<ValidationErrors>>
) => {
  setValidationErrors(prev => {
    if (prev[field]) {
      const newErrors = { ...prev };
      delete newErrors[field];
      return newErrors;
    }
    return prev;
  });
};

/**
 * Common form modification checker
 */
export const isFormModified = <T extends FormDataType>(
  currentData: T,
  originalData: T | null
): boolean => {
  if (!originalData) return true;
  return JSON.stringify(currentData) !== JSON.stringify(originalData);
};