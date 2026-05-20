import axios from 'axios';

export interface SsoValidationRequest {
  provider: string;
  clientId?: string;
  clientSecret?: string;
  tenantId: string;
  idpUrl: string;
  authProtocol: string;
  redirectUri?: string;
  certificate?: string;
}

export interface SsoValidationResponse {
  success: boolean;
  message: string;
}

function getSsoValidationApiBaseUrl(): string {
  // Handle both localhost and server requests
  // SSO validation API should always use port 8099
  // Check for specific SSO API URL first, then use port 8099 for localhost
  if (process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL) {
    // Use specific SSO API URL if provided
    return process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
  }
  if (process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL) {
    // If PROXY_URL is set, check if it's localhost and replace port with 8099
    const proxyUrl = process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
    if (proxyUrl.includes('localhost')) {
      // Replace any localhost port with 8099
      return proxyUrl.replace(/localhost:\d+/, 'localhost:8099');
    }
    // For non-localhost (server), use the proxy URL as-is
    return proxyUrl;
  }
  // Default to localhost:8099
  return 'http://localhost:8099';
}

function messageIndicatesFailure(message: any): boolean {
  const messageLower = String(message).toLowerCase();
  return (
    messageLower.includes('failed') ||
    messageLower.includes('failure') ||
    messageLower.includes('error') ||
    messageLower.includes('invalid')
  );
}

function parseSsoValidationResponseData(responseData: any, httpStatus: number): SsoValidationResponse {
  // Check if response has success field directly
  if (typeof responseData === 'object' && responseData && 'success' in responseData) {
    return {
      success: Boolean(responseData.success),
      message: String(responseData.message || ''),
    };
  }

  // Handle case where response might be wrapped
  if (responseData && typeof responseData === 'object') {
    // Try to extract success and message from various possible structures
    const message =
      responseData.message ||
      responseData.Message ||
      'SSO validation completed';

    // Check for explicit success field first
    if ('success' in responseData) {
      return {
        success: Boolean(responseData.success),
        message: String(message),
      };
    }

    // Check for status field
    if ('status' in responseData) {
      const status = responseData.status;
      const isSuccess = status === 'success' || status === 'Success';
      return {
        success: isSuccess,
        message: String(message),
      };
    }

    // Check if message contains failure keywords
    const isFailureMessage = messageIndicatesFailure(message);

    if (isFailureMessage) {
      return {
        success: false,
        message: String(message),
      };
    }

    // If no explicit success/failure indicators, check HTTP status
    // Only treat as success if status is 200 AND message doesn't indicate failure
    return {
      success: httpStatus === 200 && !isFailureMessage,
      message: String(message),
    };
  }

  // Fallback: assume success if we got a 200 response
  return {
    success: true,
    message: 'SSO validation successful',
  };
}

function extractErrorMessageFromErrorData(errorData: any): string {
  if (!errorData) return '';

  // Try to extract message from different possible fields
  let errorMessage =
    errorData.message ||
    errorData.error ||
    errorData.Message ||
    errorData.errorMessage ||
    errorData.detail ||
    '';

  // If we have errors array, try to extract messages from it
  if (!errorMessage && errorData.errors && Array.isArray(errorData.errors)) {
    const errorMessages = errorData.errors
      .map((err: any) => err.message || err.error || err)
      .filter(Boolean)
      .join('; ');
    if (errorMessages) {
      errorMessage = errorMessages;
    }
  }

  // If still no message, try to stringify the whole response safely
  if (!errorMessage) {
    errorMessage = typeof errorData === 'object' ? JSON.stringify(errorData) : String(errorData);
  }

  return errorMessage;
}

/**
 * Validates SSO configuration by calling the validation API
 * @param request - SSO validation request data
 * @returns Promise with validation response
 */
export async function validateSsoConfiguration(
  request: SsoValidationRequest
): Promise<SsoValidationResponse> {
  const API_BASE_URL = getSsoValidationApiBaseUrl();
  
  const endpoint = `${API_BASE_URL}/api/sso/auth/validate`;

  console.log('SSO Validation API: Request body', request);
  console.log('SSO Validation API: Endpoint URL', endpoint);
  console.log('SSO Validation API: Environment', process.env.NODE_ENV);

  try {
    const response = await axios.post<SsoValidationResponse>(endpoint, request, {
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true,
      timeout: 30000, // 30 second timeout
    });

    console.log('SSO Validation API: Response status', response.status);
    console.log('SSO Validation API: Response data', response.data);

    // Handle different response structures
    return parseSsoValidationResponseData(response.data, response.status);
  } catch (error: any) {
    // Log full error response for debugging
    const errorResponse = error?.response;
    const errorData = errorResponse?.data;
    
    console.error('SSO Validation API: Error details', {
      message: error?.message,
      status: errorResponse?.status,
      statusText: errorResponse?.statusText,
      headers: errorResponse?.headers,
      url: endpoint,
    });
    
    // Log the full response body
    console.log('SSO Validation API: Full error response', JSON.stringify(errorData, null, 2));
    console.log('SSO Validation API: Error response data (raw)', errorData);

    // Handle different error scenarios
    if (error.response) {
      // Server responded with error status
      // Extract error message from various possible response structures
      let errorMessage = extractErrorMessageFromErrorData(errorData);
      
      // Fallback to status text if no message found
      if (!errorMessage) {
        errorMessage = `Validation failed: ${errorResponse.statusText || 'Unknown error'}`;
      }
      
      // Create error with full details
      const validationError = new Error(errorMessage);
      // Attach full response data to error object for debugging
      (validationError as any).responseData = errorData;
      (validationError as any).status = errorResponse.status;
      
      throw validationError;
    } else if (error.request) {
      // Request was made but no response received
      throw new Error('No response received from server. Please check your connection.');
    } else {
      // Error in request setup
      throw new Error(error.message || 'An error occurred while validating SSO configuration.');
    }
  }
}

