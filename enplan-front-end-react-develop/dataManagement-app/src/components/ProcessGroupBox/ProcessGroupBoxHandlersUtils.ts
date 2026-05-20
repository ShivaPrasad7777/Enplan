// ProcessGroupBoxHandlersUtils.ts - Common utilities for handler functions

export interface HandlerContext {
  id: string;
  name: string;
  onCopy?: () => void;
}

export interface AsyncHandlerOptions {
  actionName: string;
  apiCall: () => Promise<any>;
  onSuccess?: () => void;
  onError?: (error: any) => void;
}

/**
 * Creates a standardized async handler with logging and error handling
 */
export const createAsyncHandler = async (
  context: HandlerContext,
  options: AsyncHandlerOptions
): Promise<void> => {
  const { id, name } = context;
  const { actionName, apiCall, onSuccess, onError } = options;

  console.log(`${actionName}: ${id} (${name})`);

  try {
    await apiCall();
    console.log(`${actionName} completed successfully`);
    if (onSuccess) {
      onSuccess();
    }
    // Removed onCopy() call - operations shouldn't trigger full list refresh/repositioning
  } catch (error) {
    console.error(`Failed to ${actionName.toLowerCase()}:`, error);
    if (onError) {
      onError(error);
    }
  }
};

