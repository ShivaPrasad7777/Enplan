import {
  validateMobileSmsTwilioCredentials,
  validateMobileWhatsappTwilioCredentials,
  validateMobileNexmoCredentials,
} from '../../src/services/mobileNotificationValidationService';

// We'll mock the underlying smsValidationService functions which the module delegates to
const mockValidateTwilio = jest.fn();
const mockValidateNexmo = jest.fn();

jest.mock('../../src/services/smsValidationService', () => ({
  validateTwilioCredentials: (...args: any[]) => mockValidateTwilio(...args),
  validateNexmoCredentials: (...args: any[]) => mockValidateNexmo(...args),
}));

describe('mobileNotificationValidationService wrappers', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('validateMobileSmsTwilioCredentials forwards request and returns result', async () => {
    const req = { accountSid: 'sid', authToken: 'tok', phoneNumber: '+123' };

    mockValidateTwilio.mockResolvedValueOnce({ success: true, message: 'ok' });

    const res = await validateMobileSmsTwilioCredentials(req as any);

    expect(res).toEqual({ success: true, message: 'ok' });
    expect(mockValidateTwilio).toHaveBeenCalledTimes(1);
    expect(mockValidateTwilio).toHaveBeenCalledWith({
      accountSid: 'sid',
      authToken: 'tok',
      phoneNumber: '+123',
    });
  });

  it('validateMobileWhatsappTwilioCredentials uses same Twilio delegate and propagates failure', async () => {
    const req = { accountSid: 'a', authToken: 'b', phoneNumber: '+9' };

    mockValidateTwilio.mockRejectedValueOnce(new Error('twilio down'));

    await expect(validateMobileWhatsappTwilioCredentials(req as any)).rejects.toThrow('twilio down');
    expect(mockValidateTwilio).toHaveBeenCalledTimes(1);
    expect(mockValidateTwilio).toHaveBeenCalledWith({
      accountSid: 'a',
      authToken: 'b',
      phoneNumber: '+9',
    });
  });

  it('validateMobileNexmoCredentials forwards request and returns success', async () => {
    const req = { apiKey: 'k', apiSecret: 's', brandName: 'brand' };

    mockValidateNexmo.mockResolvedValueOnce({ success: true, message: 'nexmo ok' });

    const res = await validateMobileNexmoCredentials(req as any);

    expect(res).toEqual({ success: true, message: 'nexmo ok' });
    expect(mockValidateNexmo).toHaveBeenCalledTimes(1);
    expect(mockValidateNexmo).toHaveBeenCalledWith({
      apiKey: 'k',
      apiSecret: 's',
      brandName: 'brand',
    });
  });

  it('throws when request is undefined or null (guarding property access)', async () => {
    await expect(validateMobileSmsTwilioCredentials(undefined as any)).rejects.toThrow(TypeError);
    expect(mockValidateTwilio).not.toHaveBeenCalled();

    await expect(validateMobileNexmoCredentials(null as any)).rejects.toThrow(TypeError);
    expect(mockValidateNexmo).not.toHaveBeenCalled();
  });

  it('passes through unexpected extra fields without modification', async () => {
    const req: any = { accountSid: 's', authToken: 't', phoneNumber: '+1', extra: 123 };
    mockValidateTwilio.mockResolvedValueOnce({ success: true, message: 'ok extra' });

    const res = await validateMobileSmsTwilioCredentials(req);

    expect(res).toEqual({ success: true, message: 'ok extra' });
    expect(mockValidateTwilio).toHaveBeenCalledWith({
      accountSid: 's',
      authToken: 't',
      phoneNumber: '+1',
    });
  });
});
