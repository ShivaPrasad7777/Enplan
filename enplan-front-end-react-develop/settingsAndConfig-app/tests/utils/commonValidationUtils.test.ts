// Use ts-jest friendly mocking
jest.mock('../../src/utils/formValidationUtils', () => ({
  validateEmail: jest.fn(),
}));

import { validateEmail } from '../../src/utils/formValidationUtils';
import * as utils from '../../src/utils/commonValidationUtils';

describe('commonValidationUtils', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('validateRequiredField', () => {
    it('returns error for undefined/null/whitespace', () => {
      expect(utils.validateRequiredField(undefined, 'Field')).toBe('Field is required');
      expect(utils.validateRequiredField(null, 'Field')).toBe('Field is required');
      expect(utils.validateRequiredField('   ', 'Field')).toBe('Field is required');
    });

    it('returns null for non-empty values', () => {
      expect(utils.validateRequiredField(' value ', 'Field')).toBeNull();
    });
  });

  describe('validateEmailField', () => {
    it('returns null when value is falsy', () => {
      expect(utils.validateEmailField(undefined)).toBeNull();
      expect(utils.validateEmailField(null)).toBeNull();
      expect(utils.validateEmailField('')).toBeNull();
    });

    it('returns error when email invalid', () => {
      (validateEmail as jest.Mock).mockReturnValue(false);
      expect(utils.validateEmailField('bad', 'My Email')).toBe('My Email must be a valid email address');
      expect(validateEmail).toHaveBeenCalledWith('bad');
    });

    it('returns null when email valid', () => {
      (validateEmail as jest.Mock).mockReturnValue(true);
      expect(utils.validateEmailField('ok@test.com', 'My Email')).toBeNull();
    });
  });

  describe('validateProviderFields', () => {
    it('returns empty errors when no provider selected', () => {
      const errors = utils.validateProviderFields({}, utils.CHANNEL_PROVIDER_CONFIGS);
      expect(errors).toEqual({});
    });

    it('returns empty errors when provider not found', () => {
      const errors = utils.validateProviderFields({ channelProvider: 'UNKNOWN' }, utils.CHANNEL_PROVIDER_CONFIGS);
      expect(errors).toEqual({});
    });

    it('validates required text and email fields for a matching config', () => {
      const providerConfigs = [
        {
          provider: 'TESTPROV',
          requiredFields: [
            { field: 'a', label: 'A' },
            { field: 'b', label: 'B', type: 'email' }
          ]
        }
      ];

      // b will be checked as email (invalid), a is missing (required)
      (validateEmail as jest.Mock).mockReturnValue(false);

      const errors = utils.validateProviderFields({ channelProvider: 'TESTPROV', b: 'bad' }, providerConfigs);
      expect(errors).toHaveProperty('a', 'A is required');
      expect(errors).toHaveProperty('b', 'B must be a valid email address');
    });

    it('matches provider when provider string includes config provider', () => {
      // Use exported CHANNEL_PROVIDER_CONFIGS which contains 'MICROSOFT TEAMS'
      (validateEmail as jest.Mock).mockReturnValue(false);
      const formData = { channelProvider: 'MICROSOFT TEAMS - PROD' };
      const errors = utils.validateProviderFields(formData, utils.CHANNEL_PROVIDER_CONFIGS);
      // TEAMS_REQUIRED_FIELDS contains webhookUrl and channelName among others
      expect(Object.keys(errors).length).toBeGreaterThan(0);
      expect(errors).toHaveProperty('webhookUrl');
      expect(errors).toHaveProperty('channelName');
    });
  });

  describe('validateSmtpForm', () => {
    it('requires password when not edit mode', () => {
      const res = utils.validateSmtpForm({}, false, false, false);
      expect(res).toHaveProperty('password', 'Password is required');
    });

    it('does not require password when edit mode and not changed and originalHasPassword true', () => {
      const res = utils.validateSmtpForm({}, true, false, true);
      expect(res).toEqual({});
    });

    it('requires password when edit mode but passwordChanged true', () => {
      const res = utils.validateSmtpForm({}, true, true, true);
      expect(res).toHaveProperty('password', 'Password is required');
    });

    it('validates username and fromEmailAddress via email validator', () => {
      (validateEmail as jest.Mock).mockImplementation((v: string) => v === 'good@x.com');

      const formData = {
        username: 'bad',
        fromEmailAddress: 'alsobad'
      };

      const res = utils.validateSmtpForm(formData, false, false, false);
      expect(res).toHaveProperty('username', 'Username must be a valid email address');
      expect(res).toHaveProperty('fromEmailAddress', 'From Email Address must be a valid email address');
    });
  });

  describe('validateChannelForm', () => {
    it('adds provider selection error when channelProvider missing', () => {
      const res = utils.validateChannelForm({});
      expect(res).toHaveProperty('channelProvider', 'Channel Provider is required');
    });

    it('includes provider field errors when provider selected', () => {
      (validateEmail as jest.Mock).mockReturnValue(false);
      const res = utils.validateChannelForm({ channelProvider: 'SLACK' });
      // Should include slack required fields
      expect(res).toHaveProperty('workspaceName');
      expect(res).toHaveProperty('webhookUrl');
    });
  });

  describe('areProviderRequiredFieldsFilled', () => {
    it('returns false when provider missing or config missing', () => {
      expect(utils.areProviderRequiredFieldsFilled({}, undefined)).toBe(false);
      expect(utils.areProviderRequiredFieldsFilled({}, 'UNKNOWN', utils.CHANNEL_PROVIDER_CONFIGS)).toBe(false);
    });

    it('returns false when not all required fields are filled', () => {
      const formData = { workspaceName: '  ', webhookUrl: null };
      expect(utils.areProviderRequiredFieldsFilled(formData, 'SLACK', utils.CHANNEL_PROVIDER_CONFIGS)).toBe(false);
    });

    it('returns true when all required fields are filled and not edit mode', () => {
      const formData = { workspaceName: 'W', webhookUrl: 'U', oauthToken: 'T', channelId: 'C' };
      expect(utils.areProviderRequiredFieldsFilled(formData, 'SLACK', utils.CHANNEL_PROVIDER_CONFIGS)).toBe(true);
    });

    it('returns false when edit mode and form not modified', () => {
      const formData = { workspaceName: 'W', webhookUrl: 'U', oauthToken: 'T', channelId: 'C' };
      expect(utils.areProviderRequiredFieldsFilled(formData, 'SLACK', undefined, true, false)).toBe(false);
    });

    it('matches provider when provider string includes config provider', () => {
      const formData = { channelName: 'c', webhookUrl: 'u', tenantId: 't', clientId: 'i', clientSecret: 's' };
      expect(utils.areProviderRequiredFieldsFilled(formData, 'MICROSOFT TEAMS - X')).toBe(true);
    });
  });

  it('exports PASSWORD_LABEL as Password', () => {
    expect(utils.PASSWORD_LABEL).toBe('Password');
  });
});
