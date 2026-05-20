import axios from 'axios';

export interface SmtpValidationRequest {
  provider: string;
  smtpServer: string;
  port: number;
  encryption: string;
  username: string;
  password: string;
  fromEmail: string;
}

export interface SmtpValidationResponse {
  success: boolean;
  message: string;
}

/**
 * Validates SMTP configuration by calling the validation API
 * @param request - SMTP validation request data
 * @returns Promise with validation response
 */
export async function validateSmtpConfiguration(
  request: SmtpValidationRequest
): Promise<SmtpValidationResponse> {
  const API_BASE_URL = getSmtpApiBaseUrl();
  const endpoint = `${API_BASE_URL}/api/notification/smtp/validate`;

  console.log('SMTP Validation API: Request body', request);
  console.log('SMTP Validation API: Endpoint URL', endpoint);
  console.log('SMTP Validation API: Environment', process.env.NODE_ENV);

  try {
    const response = await axios.post<SmtpValidationResponse>(endpoint, request, {
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true,
      timeout: 30000, // 30 second timeout
    });

    console.log('SMTP Validation API: Response status', response.status);
    console.log('SMTP Validation API: Response data', response.data);

    return parseSmtpValidationResponse(response);
  } catch (error: any) {
    return handleSmtpValidationError(error, endpoint);
  }
}

function getSmtpApiBaseUrl(): string {
  // Prefer the Settings & Config API URL when available
  if (process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL) {
    return process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
  }

  if (process.env.REACT_APP_SMTP_API_URL) {
    return process.env.REACT_APP_SMTP_API_URL;
  }

  if (process.env.REACT_APP_PROXY_URL) {
    const proxyUrl = process.env.REACT_APP_PROXY_URL;
    return proxyUrl.includes('localhost')
      ? proxyUrl.replace(/localhost:\d+/, 'localhost:8099')
      : proxyUrl;
  }

  return 'http://localhost:8099';
}

function parseSmtpValidationResponse(response: any): SmtpValidationResponse {
  const responseData = response.data;
  let isSuccess = false;

  if (typeof responseData === 'object' && 'success' in responseData) {
    isSuccess = Boolean(responseData.success);
  } else if (responseData && typeof responseData === 'object') {
    if ('status' in responseData) {
      const status = responseData.status;
      isSuccess = status === 'success' || status === 'Success';
    } else if (response.status >= 200 && response.status < 300) {
      const message = String(responseData.message || responseData.Message || '');
      const messageLower = message.toLowerCase();
      const hasFailureKeywords = messageLower.includes('failed') || 
                                 messageLower.includes('failure') ||
                                 messageLower.includes('error') ||
                                 messageLower.includes('invalid');
      isSuccess = !hasFailureKeywords;
    }
  } else if (response.status >= 200 && response.status < 300) {
    isSuccess = true;
  }

  return {
    success: isSuccess,
    message: '',
  };
}

function handleSmtpValidationError(error: any, endpoint: string): SmtpValidationResponse {
  console.error('SMTP Validation API: Error details', {
    message: error?.message,
    status: error?.response?.status,
    statusText: error?.response?.statusText,
    data: error?.response?.data,
    url: endpoint,
  });

  return {
    success: false,
    message: '',
  };
}

