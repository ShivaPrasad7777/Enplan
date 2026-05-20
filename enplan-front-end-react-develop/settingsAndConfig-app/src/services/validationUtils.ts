import axios from 'axios';

export interface GenericValidationResponse {
  success?: boolean;
  valid?: boolean; // some services use 'valid'
  message?: string;
  Message?: string;
  status?: string;
  errors?: string[];
}

export function getServiceApiBaseUrl(envVar?: string): string {
  if (envVar && process.env[envVar]) return process.env[envVar];
  if (process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL) return process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
  return 'http://localhost:8099';
}

export function makeResponse(success: boolean, message?: any, successWord?: string, failureWord?: string) {
  return {
    success,
    message: String(message ?? (success ? successWord ?? 'Validation succeeded' : failureWord ?? 'Validation failed')),
  };
}

export function parseGenericValidationResponse(
  responseData: any,
  defaults: { successMessage?: string; failureMessage?: string; completedMessage?: string }
): { success: boolean; message: string } {
  if (!responseData) throw new Error('Empty response from validation API');

  if (typeof responseData !== 'object') throw new Error('Invalid response format from validation API');

  const getBooleanField = (obj: any, field: string): boolean | null => {
    if (field in obj) {
      const v = obj[field];
      if (typeof v === 'boolean') return v;
      throw new Error(`Invalid response format: ${field} field must be a boolean`);
    }
    return null;
  };

  const trySuccess = getBooleanField(responseData, 'success') ?? getBooleanField(responseData, 'valid');
  if (trySuccess !== null) return makeResponse(trySuccess, responseData.message, defaults.successMessage, defaults.failureMessage);

  const message = responseData.message || responseData.Message || defaults.completedMessage || '';

  if ('status' in responseData) {
    const status = String(responseData.status);
    const isSuccess = /^success$/i.test(status);
    return makeResponse(isSuccess, message, defaults.successMessage, defaults.failureMessage);
  }

  if (Array.isArray(responseData.errors) && responseData.errors.length > 0) {
    return makeResponse(false, responseData.errors.join(', '), defaults.successMessage, defaults.failureMessage);
  }

  const messageLower = String(message).toLowerCase();
  const isFailureMessage = ['failed', 'failure', 'error', 'invalid'].some((term) => messageLower.includes(term));

  if (isFailureMessage) return makeResponse(false, message, defaults.successMessage, defaults.failureMessage);

  return makeResponse(false, message || defaults.failureMessage || 'Validation failed. Invalid response from server.');
}

export async function postValidation<T = any>(endpoint: string, body: any, timeout = 30000) {
  return axios.post<T>(endpoint, body, {
    headers: { 'Content-Type': 'application/json' },
    withCredentials: true,
    timeout,
  });
}

export function extractErrorMessageFromAxios(error: any, endpoint?: string) {
  // endpoint is optional but useful for logs; include it when present
  if (error.response) {
    const errorData = error.response.data;
    const msg = errorData?.message || errorData?.error || errorData?.Message || `Validation failed: ${error.response.statusText}`;
    return endpoint ? `${msg} (url: ${endpoint})` : msg;
  }
  if (error.request) return endpoint ? `No response received from server at ${endpoint}. Please check your connection.` : 'No response received from server. Please check your connection.';
  return error.message || 'An error occurred while validating credentials.';
}

export async function validateUsingEndpoint<TResponse = any>(
  envVar: string | undefined,
  endpointPath: string,
  requestBody: any,
  defaults: { successMessage?: string; failureMessage?: string; completedMessage?: string },
  logPrefix?: string
): Promise<{ success: boolean; message: string }> {
  const API_BASE_URL = getServiceApiBaseUrl(envVar);
  const endpoint = `${API_BASE_URL}${endpointPath}`;

  const prefix = logPrefix ? `${logPrefix} Validation API` : 'Validation API';
  console.log(`${prefix}: Request body`, requestBody);
  console.log(`${prefix}: Endpoint URL`, endpoint);
  console.log(`${prefix}: Environment`, process.env.NODE_ENV);

  try {
    const response = await postValidation<TResponse>(endpoint, requestBody);

    console.log(`${prefix}: Response status`, response.status);
    console.log(`${prefix}: Response data`, response.data);

    return parseGenericValidationResponse(response.data, defaults);
  } catch (error: any) {
    console.error(`${prefix}: Error details`, {
      message: error?.message,
      status: error?.response?.status,
      statusText: error?.response?.statusText,
      data: error?.response?.data,
      url: endpoint,
    });

    throw new Error(extractErrorMessageFromAxios(error, endpoint));
  }
}
