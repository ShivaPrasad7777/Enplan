// Shared error logging utilities to eliminate duplication

/**
 * Log processor configuration error with consistent format
 */
export const logProcessorConfigError = (context: string, error: any): void => {
  console.error(`[${context}] Failed to load processor configuration:`, error);
  console.error(`[${context}] Error details:`, {
    message: error?.message,
    response: error?.response?.data,
    status: error?.response?.status,
    url: error?.config?.url
  });
};

/**
 * Log process group configuration error with consistent format
 */
export const logProcessGroupConfigError = (context: string, error: any): void => {
  console.error(`[${context}] Failed to load process group configuration:`, error);
  console.error(`[${context}] Error details:`, {
    message: error?.message,
    response: error?.response?.data,
    status: error?.response?.status,
    url: error?.config?.url
  });
};


