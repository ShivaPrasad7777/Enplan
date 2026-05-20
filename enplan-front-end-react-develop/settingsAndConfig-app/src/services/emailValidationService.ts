import { validateUsingEndpoint } from './validationUtils';

export interface EmailValidationRequest {
  apiToken: string;
  fromEmail: string;
}

export interface EmailValidationResponse {
  success: boolean;
  message: string;
}

/**
 * Validates MailerSend email gateway credentials by calling the validation API
 * @param request - Email validation request data
 * @returns Promise with validation response
 */
export async function validateEmailCredentials(
  request: EmailValidationRequest
): Promise<EmailValidationResponse> {
  return validateUsingEndpoint<EmailValidationResponse>(
    'REACT_APP_EMAIL_API_URL',
    '/api/email-gateway/mailersend/validate',
    request,
    {
      successMessage: 'Mailersend credentials are valid',
      failureMessage: 'Email validation failed',
      completedMessage: 'Email validation completed',
    },
    'Email'
  );
}

