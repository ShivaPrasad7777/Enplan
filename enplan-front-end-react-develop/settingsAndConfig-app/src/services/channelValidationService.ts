import axios from 'axios';

export interface ChannelValidationRequest {
  provider: string;
  webhookUrl: string;
  oauthToken?: string;
  channelId?: string;
  workspaceName?: string;
  tenantId?: string;
  clientId?: string;
  clientSecret?: string;
  channelName?: string;
}

export interface ChannelValidationResponse {
  success: boolean;
  message?: string;
  data?: any;
}

/**
 * Validates channel configuration by calling the validation API
 * Behaviour mirrors `validateSmtpConfiguration` used by SMTP setup:
 * - Chooses base URL from `REACT_APP_CHANNEL_API_URL` or `REACT_APP_PROXY_URL` (with localhost port replacement)
 * - Defaults to http://localhost:4001
 * - Parses response leniently and returns { success: boolean, message }
 */
export async function validateChannelConfiguration(
  request: ChannelValidationRequest
): Promise<ChannelValidationResponse> {
  const API_BASE_URL = getChannelApiBaseUrl();
  const provider = (request.provider ?? '').toString().toUpperCase();
  const endpoint = `${API_BASE_URL}/api/channel-integration/validate/${provider}`;

  console.log('Channel Validation API: Request body', request);
  console.log('Channel Validation API: Endpoint URL', endpoint);

  try {
    const response = await axios.post(endpoint, request, {
      headers: { 'Content-Type': 'application/json' },
      withCredentials: true,
      timeout: 30000,
    });

    console.log('Channel Validation API: Response status', response.status);
    console.log('Channel Validation API: Response data', response.data);

    return parseChannelValidationResponse(response);
  } catch (error: unknown) {
    return handleChannelValidationError(error, endpoint);
  }
}

function getChannelApiBaseUrl(): string {
  // Prefer the central settings-and-config API URL when available (set at build time)
  if (process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL) {
    return process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
  }

  if (process.env.REACT_APP_CHANNEL_API_URL) {
    return process.env.REACT_APP_CHANNEL_API_URL;
  }

  if (process.env.REACT_APP_PROXY_URL) {
    const proxyUrl = process.env.REACT_APP_PROXY_URL;
    return proxyUrl.includes('localhost')
      ? proxyUrl.replace(/localhost:\d+/, 'localhost:4001')
      : proxyUrl;
  }

  return 'http://localhost:8099';
}

function parseChannelValidationResponse(response: any): ChannelValidationResponse {
  const responseData = response.data;
  let isSuccess = false;

  if (typeof responseData === 'object' && responseData !== null) {
    if ('success' in responseData) {
      isSuccess = Boolean(responseData.success);
    } else if ('status' in responseData) {
      const status = responseData.status;
      isSuccess = ['success', 'Success', 'Ok', 'OK'].includes(String(status));
    } else if (response.status >= 200 && response.status < 300) {
      const message = String(responseData.message ?? responseData.Message ?? '');
      const messageLower = message.toLowerCase();
      const hasFailureKeywords = messageLower.includes('failed') || messageLower.includes('failure') || messageLower.includes('error') || messageLower.includes('invalid');
      isSuccess = !hasFailureKeywords;
    }
  } else if (response.status >= 200 && response.status < 300) {
    isSuccess = true;
  }

  return {
    success: isSuccess,
    message: '',
    data: responseData,
  };
}

function handleChannelValidationError(error: unknown, endpoint: string): ChannelValidationResponse {
  const anyErr = error as { message?: string; response?: { status?: number; statusText?: string; data?: any } };
  console.error('Channel Validation API: Error details', {
    message: anyErr?.message,
    status: anyErr?.response?.status,
    statusText: anyErr?.response?.statusText,
    data: anyErr?.response?.data,
    url: endpoint,
  });

  return {
    success: false,
    message: '',
    data: anyErr?.response?.data,
  };
}
