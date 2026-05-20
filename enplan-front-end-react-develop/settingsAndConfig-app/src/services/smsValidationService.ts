import { validateUsingEndpoint } from './validationUtils';

export interface TwilioValidationRequest {
  accountSid: string;
  authToken: string;
  phoneNumber: string;
}

export interface NexmoValidationRequest {
  apiKey: string;
  apiSecret: string;
  brandName: string;
}

export interface SmsValidationResponse {
  success: boolean;
  message: string;
}

/**
 * Validates Twilio gateway credentials by calling the validation API
 * @param request - Twilio validation request data
 * @returns Promise with validation response
 */
export async function validateTwilioCredentials(
  request: TwilioValidationRequest
): Promise<SmsValidationResponse> {
  return validateUsingEndpoint<SmsValidationResponse>(
    'REACT_APP_SMS_API_URL',
    '/api/sms-gateway/twilio/validate',
    request,
    {
      successMessage: 'Twilio credentials are valid',
      failureMessage: 'Twilio validation failed',
      completedMessage: 'Twilio validation completed',
    },
    'Twilio'
  );
}

/**
 * Validates Nexmo gateway credentials by calling the validation API
 * @param request - Nexmo validation request data
 * @returns Promise with validation response
 */
export async function validateNexmoCredentials(
  request: NexmoValidationRequest
): Promise<SmsValidationResponse> {
  return validateUsingEndpoint<SmsValidationResponse>(
    'REACT_APP_SMS_API_URL',
    '/api/sms-gateway/nexmo/validate',
    request,
    {
      successMessage: 'Nexmo credentials are valid',
      failureMessage: 'Nexmo validation failed',
      completedMessage: 'Nexmo validation completed',
    },
    'Nexmo'
  );
}

