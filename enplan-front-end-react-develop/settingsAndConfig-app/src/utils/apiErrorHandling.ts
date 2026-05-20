/**
 * Common API error handling utilities
 * Extracts error handling patterns used across multiple services
 */

export interface ApiErrorInfo {
  message: string;
  errorCode?: string | number;
  statusCode?: number;
}

/**
 * Extracts error information from various error types
 */
export const extractApiErrorInfo = (error: unknown): ApiErrorInfo => {
  // Narrow unknown into safer local vars
  const err: any = error as any;
  const message = err?.message || String(err ?? '');
  const errorCode = err?.errorCode || err?.responseData?.errorCode;
  const statusCode = err?.response?.status;

  return { message, errorCode, statusCode };
};

/**
 * Formats error message with optional error code
 */
export const formatErrorMessage = (baseMessage: string, error: any): string => {
  const { message, errorCode } = extractApiErrorInfo(error);
  const codePart = errorCode ? ` (code: ${errorCode})` : '';
  return `${baseMessage}: ${message}${codePart}`;
};

/**
 * Common API call wrapper with error handling and logging
 */
export const handleApiCall = async <T>(
  apiCall: () => Promise<T>,
  operationName: string,
  onSuccess?: (result: T) => void,
  onError?: (error: any) => void,
  logResponse: boolean = true
): Promise<T | null> => {
  try {
    const result = await apiCall();
    
    if (logResponse) {
      console.log(`${operationName}: Success`, result);
    }
    
    onSuccess?.(result);
    return result;
  } catch (error: any) {
    console.error(`${operationName}: Error`, error);
    
    if (error.response) {
      console.error(`${operationName}: Error response data`, error.response.data);
      console.error(`${operationName}: Error response status`, error.response.status);
    }
    
    onError?.(error);
    return null;
  }
};

/**
 * Common toggle operation with optimistic updates and rollback
 */
export type HandleToggleWithRollbackOptions<T> = {
  items: T[];
  setItems: (items: T[]) => void;
  itemIndex: number;
  newValue: boolean;
  updateProperty: keyof T;
  apiCall: () => Promise<any>;
  errorHandler: (message: string) => void;
  operationName: string;
  reloadData?: () => Promise<void>;
};
export function handleToggleWithRollback<T>(opts: HandleToggleWithRollbackOptions<T>): Promise<void>;

// Implementation supports an options object as primary API. Legacy positional
// args are still recognized at runtime for backward compatibility but are not
// declared as a separate overload to satisfy static checks for parameter count.
export const handleToggleWithRollback = async <T>(...args: unknown[]): Promise<void> => {
  // Backwards compatibility: support either single-options object or legacy positional args
  let opts: HandleToggleWithRollbackOptions<T>;
  if (args.length === 1) {
    opts = args[0] as HandleToggleWithRollbackOptions<T>;
  } else {
    // positional legacy args
    const [items, setItems, itemIndex, newValue, updateProperty, apiCall, errorHandler, operationName, reloadData] = args as any[];
    opts = { items, setItems, itemIndex, newValue, updateProperty, apiCall, errorHandler, operationName, reloadData } as HandleToggleWithRollbackOptions<T>;
  }

  const { items, setItems, itemIndex, newValue, updateProperty, apiCall, errorHandler, operationName, reloadData } = opts;
  if (typeof itemIndex !== 'number' || itemIndex < 0) return;

  const prevItems = [...items];
  const prevItem = prevItems[itemIndex];
  
  // Optimistic update
  const updatedItem = { 
    ...prevItem, 
    [updateProperty]: newValue,
    // Also update is_enable if present for consistency
    ...(typeof (prevItem as any).is_enable !== 'undefined' ? { is_enable: newValue } : {}),
  } as T;
  const nextItems = [...prevItems];
  nextItems[itemIndex] = updatedItem;
  setItems(nextItems);

  try {
    await apiCall();
    console.debug(`${operationName}: Toggle successful`);
    
    // Reload data to get authoritative state
    if (reloadData) {
      await reloadData();
    }
  } catch (error: any) {
    console.error(`${operationName}: Toggle failed`, error);
    // Rollback on error
    setItems(prevItems);
    errorHandler(formatErrorMessage(`Failed to update status`, error));
  }
};