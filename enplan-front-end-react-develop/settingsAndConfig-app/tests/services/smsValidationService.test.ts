import { validateTwilioCredentials, validateNexmoCredentials } from '../../src/services/smsValidationService';

// Mock the underlying validation util so we can assert it was called correctly
const mockValidateUsingEndpoint = jest.fn();

jest.mock('../../src/services/validationUtils', () => ({
  validateUsingEndpoint: (...args: any[]) => mockValidateUsingEndpoint(...args),
}));

describe('smsValidationService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('validateTwilioCredentials forwards request and returns success response', async () => {
    const req = { accountSid: 'sid', authToken: 'tok', phoneNumber: '+111' };

    mockValidateUsingEndpoint.mockResolvedValueOnce({ success: true, message: 'Twilio credentials are valid' });

    const res = await validateTwilioCredentials(req as any);

    expect(res).toEqual({ success: true, message: 'Twilio credentials are valid' });

    expect(mockValidateUsingEndpoint).toHaveBeenCalledTimes(1);
    expect(mockValidateUsingEndpoint).toHaveBeenCalledWith(
      'REACT_APP_SMS_API_URL',
      '/api/sms-gateway/twilio/validate',
      req,
      {
        successMessage: 'Twilio credentials are valid',
        failureMessage: 'Twilio validation failed',
        completedMessage: 'Twilio validation completed',
      },
      'Twilio'
    );
  });

  it('validateNexmoCredentials forwards request and returns success response', async () => {
    const req = { apiKey: 'k', apiSecret: 's', brandName: 'b' };

    mockValidateUsingEndpoint.mockResolvedValueOnce({ success: true, message: 'Nexmo credentials are valid' });

    const res = await validateNexmoCredentials(req as any);

    expect(res).toEqual({ success: true, message: 'Nexmo credentials are valid' });

    expect(mockValidateUsingEndpoint).toHaveBeenCalledTimes(1);
    expect(mockValidateUsingEndpoint).toHaveBeenCalledWith(
      'REACT_APP_SMS_API_URL',
      '/api/sms-gateway/nexmo/validate',
      req,
      {
        successMessage: 'Nexmo credentials are valid',
        failureMessage: 'Nexmo validation failed',
        completedMessage: 'Nexmo validation completed',
      },
      'Nexmo'
    );
  });

  it('validateTwilioCredentials propagates errors thrown by validateUsingEndpoint', async () => {
    const req = { accountSid: 'sid' };
    mockValidateUsingEndpoint.mockRejectedValueOnce(new Error('network fail'));

    await expect(validateTwilioCredentials(req as any)).rejects.toThrow('network fail');
    expect(mockValidateUsingEndpoint).toHaveBeenCalled();
  });

  it('validateNexmoCredentials propagates errors thrown by validateUsingEndpoint', async () => {
    const req = { apiKey: 'k' };
    mockValidateUsingEndpoint.mockRejectedValueOnce(new Error('timeout'));

    await expect(validateNexmoCredentials(req as any)).rejects.toThrow('timeout');
    expect(mockValidateUsingEndpoint).toHaveBeenCalled();
  });
});
