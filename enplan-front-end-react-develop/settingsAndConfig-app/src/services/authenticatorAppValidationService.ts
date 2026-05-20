import { validateUsingEndpoint } from './validationUtils';

export interface AuthenticatorAppValidationRequest {
  providerId: number;
  clientId: string;
  clientSecret: string;
  idpUrl: string;
  redirectUrl: string;
  authProtocol: string;
  userEmail: string;
}

/**
 * Normalize auth protocol to lowercase if it's oauth2 (case-insensitive)
 * This ensures consistent format when sending to API
 */
export function normalizeAuthProtocolForValidation(authProtocol: string): string {
  if (!authProtocol) {
    return authProtocol;
  }
  // Case-insensitive check for oauth2
  if (authProtocol.toLowerCase() === 'oauth2') {
    return 'oauth2';
  }
  return authProtocol;
}

export interface AuthenticatorAppValidationResponse {
  valid: boolean;
  provider: string;
  configId: number | null;
  message: string;
  errors: string[];
  warnings: string[];
  validatedAt: string;
  validationChecks?: Array<{
    checkName: string;
    passed: boolean;
    message: string;
    durationMs: number | null;
  }>;
  connectionTest?: any;
  certificateValidation?: any;
  endpointStatuses?: any;
  validatedConfig?: any;
  recommendations?: string[];
  validationDurationMs?: number;
}

export interface AuthenticatorAppValidationResult {
  success: boolean;
  message: string;
}

/**
 * Validates Authenticator App credentials by calling the validation API
 * @param request - Authenticator App validation request data
 * @returns Promise with validation response
 */
export async function validateAuthenticatorAppCredentials(
  request: AuthenticatorAppValidationRequest
): Promise<AuthenticatorAppValidationResult> {
  return validateUsingEndpoint<AuthenticatorAppValidationResponse>(
    'REACT_APP_AUTHENTICATOR_API_URL',
    '/api/authenticator-app/validate',
    request,
    {
      successMessage: 'Authenticator App configuration is valid',
      failureMessage: 'Authenticator App validation failed',
      completedMessage: 'Authenticator App validation completed',
    },
    'Authenticator App'
  );
}

