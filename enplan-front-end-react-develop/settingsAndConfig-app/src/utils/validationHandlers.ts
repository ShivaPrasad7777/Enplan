/**
 * Common validation response handlers
 * Eliminates duplication of validation success/error handling patterns
 */

export interface ValidationHandlers {
  handleValidationSuccess: (message: string) => void;
  handleValidationError: (message: string) => void;
}

export interface ValidationMessages {
  successMessage: string;
  failureMessage: string;
}

/**
 * Creates standardized validation response handlers
 */
export const createValidationHandlers = (
  showSuccess: (message: string) => void,
  showError: (message: string) => void,
  setIsValidationSuccessful: (successful: boolean) => void
): ValidationHandlers => ({
  handleValidationSuccess: (message: string) => {
    showSuccess(message);
    setIsValidationSuccessful(true);
  },
  handleValidationError: (message: string) => {
    showError(message);
    setIsValidationSuccessful(false);
  }
});

/**
 * Common validation response handler for API calls
 */
export const handleValidationResponse = async <T extends { success: boolean }>(
  apiCall: () => Promise<T>,
  validationHandlers: ValidationHandlers,
  messages: ValidationMessages,
  operationName: string
): Promise<void> => {
  try {
    const response = await apiCall();
    console.log(`${operationName} validation API response:`, response);

    if (response.success) {
      validationHandlers.handleValidationSuccess(messages.successMessage);
    } else {
      validationHandlers.handleValidationError(messages.failureMessage);
    }
  } catch (error: any) {
    console.error(`${operationName} validation API error:`, error);
    validationHandlers.handleValidationError(messages.failureMessage);
  }
};