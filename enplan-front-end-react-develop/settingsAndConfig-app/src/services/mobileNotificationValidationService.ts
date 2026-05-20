import { validateTwilioCredentials, validateNexmoCredentials, SmsValidationResponse } from './smsValidationService';

export interface MobileTwilioValidationRequest {
  accountSid: string;
  authToken: string;
  phoneNumber: string;
}

export interface MobileNexmoValidationRequest {
  apiKey: string;
  apiSecret: string;
  brandName: string;
}

export async function validateMobileSmsTwilioCredentials(request: MobileTwilioValidationRequest): Promise<SmsValidationResponse> {
  return validateTwilioCredentials(mapTwilioRequest(request));
}

export async function validateMobileWhatsappTwilioCredentials(request: MobileTwilioValidationRequest): Promise<SmsValidationResponse> {
  return validateTwilioCredentials(mapTwilioRequest(request));
}

function mapTwilioRequest(request: MobileTwilioValidationRequest) {
  return {
    accountSid: request.accountSid,
    authToken: request.authToken,
    phoneNumber: request.phoneNumber,
  };
}

export async function validateMobileNexmoCredentials(request: MobileNexmoValidationRequest): Promise<SmsValidationResponse> {
  return validateNexmoCredentials({
    apiKey: request.apiKey,
    apiSecret: request.apiSecret,
    brandName: request.brandName,
  });
}
