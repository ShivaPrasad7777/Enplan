import { validateAuthenticatorAppCredentials, normalizeAuthProtocolForValidation, AuthenticatorAppValidationRequest } from '../../src/services/authenticatorAppValidationService';
import * as validationUtils from '../../src/services/validationUtils';

jest.mock('../../src/services/validationUtils');

const mockedValidateUsingEndpoint = validationUtils.validateUsingEndpoint as jest.MockedFunction<typeof validationUtils.validateUsingEndpoint>;

describe('authenticatorAppValidationService', () => {
  afterEach(() => {
    jest.resetAllMocks();
  });

  describe('normalizeAuthProtocolForValidation', () => {
    it('returns oauth2 in lowercase for any case variation', () => {
      expect(normalizeAuthProtocolForValidation('OAuTh2')).toBe('oauth2');
      expect(normalizeAuthProtocolForValidation('oauth2')).toBe('oauth2');
    });

    it('returns other strings unchanged and null/undefined passed through', () => {
      expect(normalizeAuthProtocolForValidation('SAML')).toBe('SAML');
      // @ts-ignore - testing null handling
      expect(normalizeAuthProtocolForValidation(null)).toBeNull();
      // @ts-ignore - testing undefined handling
      expect(normalizeAuthProtocolForValidation(undefined)).toBeUndefined();
    });
  });

  describe('validateAuthenticatorAppCredentials', () => {
    const baseRequest: AuthenticatorAppValidationRequest = {
      providerId: 1,
      clientId: 'id',
      clientSecret: 'secret',
      idpUrl: 'https://idp.test',
      redirectUrl: 'https://app/callback',
      authProtocol: 'oauth2',
      userEmail: 'user@test.com',
    };

    it('returns success when validateUsingEndpoint resolves with success boolean true', async () => {
      mockedValidateUsingEndpoint.mockResolvedValue({ success: true, message: 'ok' });

      const res = await validateAuthenticatorAppCredentials(baseRequest);

      expect(res.success).toBe(true);
      expect(res.message).toContain('ok');
      expect(mockedValidateUsingEndpoint).toHaveBeenCalledTimes(1);
    });

    it('returns success when validateUsingEndpoint resolves with valid boolean true', async () => {
      mockedValidateUsingEndpoint.mockResolvedValue({ success: true, message: 'ok' });

      const res = await validateAuthenticatorAppCredentials({ ...baseRequest, authProtocol: 'OAuTh2' });

      expect(res.success).toBe(true);
      expect(res.message).toContain('ok');
    });

    it('propagates failure message when validateUsingEndpoint resolves with success false', async () => {
      mockedValidateUsingEndpoint.mockResolvedValue({ success: false, message: 'failed' });

      const res = await validateAuthenticatorAppCredentials(baseRequest);

      expect(res.success).toBe(false);
      expect(res.message).toContain('failed');
    });

    it('throws when validateUsingEndpoint rejects with an error-like object', async () => {
      mockedValidateUsingEndpoint.mockRejectedValue(new Error('network fail'));

      await expect(validateAuthenticatorAppCredentials(baseRequest)).rejects.toThrow('network fail');
    });
  });
});
