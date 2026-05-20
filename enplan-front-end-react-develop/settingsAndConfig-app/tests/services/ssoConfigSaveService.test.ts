import { jest } from '@jest/globals';
import '@testing-library/jest-dom';

// Mock console methods to assert warnings when expected
const consoleWarn = jest.spyOn(console, 'warn').mockImplementation(() => {});
const consoleLog = jest.spyOn(console, 'log').mockImplementation(() => {});

// Mock the external utilities from serviceUtils that the service uses
jest.mock('../../src/services/serviceUtils', () => {
  const actual = jest.requireActual('../../src/services/serviceUtils');
  return {
    ...actual,
    createSaveApiBody: jest.fn((headers: string, row: string, tableName: string, uniqueColumn: string) => ({ tableName, csvData: [headers, row], hasHeaders: true, uniqueColumn })),
    makeSaveApiCall: jest.fn(async (body: any) => ({ status: 'Ok', body })),
    logOperationStart: jest.fn(),
    logCsvData: jest.fn(),
    logOperationEnd: jest.fn(),
    logSaveSuccess: jest.fn(),
  };
});

// Keep actual implementations of saveServiceUtils functions where helpful,
// but allow deterministic timestamps by mocking formatTimestamp when needed.
jest.mock('../../src/utils/saveServiceUtils', () => {
  const actual = jest.requireActual('../../src/utils/saveServiceUtils');
  return {
    ...actual,
    formatTimestamp: jest.fn(() => "'2025-12-19 00:00:00'"),
  };
});

import * as SsoService from '../../src/services/ssoConfigSaveService';
import * as ServiceUtils from '../../src/services/serviceUtils';

describe('ssoConfigSaveService', () => {
  afterAll(() => {
    consoleWarn.mockRestore();
    consoleLog.mockRestore();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('mapProviderNameToId', () => {
    it('maps known providers case-insensitively and strips spaces/underscores', () => {
      expect(SsoService.mapProviderNameToId('Microsoft')).toBe(1);
      expect(SsoService.mapProviderNameToId('mIcRoSoFt')).toBe(1);
      expect(SsoService.mapProviderNameToId('google')).toBe(2);
      // 'Google Workspace' should map to Google (2)
      expect(SsoService.mapProviderNameToId('Google Workspace')).toBe(2);
    });

    it('returns default and warns for unknown provider', () => {
      const id = SsoService.mapProviderNameToId('Some Unknown Provider');
      expect(id).toBe(1);
      expect(consoleWarn).toHaveBeenCalledWith(expect.stringContaining('Unknown provider'));
    });

    it('empty providerName warns and defaults to Microsoft', () => {
      const id = SsoService.mapProviderNameToId('');
      expect(id).toBe(1);
      expect(consoleWarn).toHaveBeenCalledWith(expect.stringContaining('mapProviderNameToId called with empty'));
    });
  });

  describe('mapProviderIdToName', () => {
    it('maps numeric and string ids to friendly names', () => {
      expect(SsoService.mapProviderIdToName(1)).toBe('Microsoft 365');
      expect(SsoService.mapProviderIdToName('2')).toBe('Google Workspace');
    });

    it('defaults and warns for unknown ids', () => {
      expect(SsoService.mapProviderIdToName(999)).toBe('Microsoft 365');
      expect(consoleWarn).toHaveBeenCalledWith(expect.stringContaining('Unknown provider ID'));
    });
  });

  describe('mapAuthProtocolToApi', () => {
    it('maps known protocols and normalizes unknown ones', () => {
      expect(SsoService.mapAuthProtocolToApi('SAML 2.0')).toBe('saml2');
      expect(SsoService.mapAuthProtocolToApi('OAuth 2.0')).toBe('oauth2');
      expect(SsoService.mapAuthProtocolToApi('Custom Protocol')).toBe('customprotocol');
    });
  });

  describe('cleanCertificate', () => {
    it('returns empty/falsey values unchanged', () => {
      expect(SsoService.cleanCertificate('')).toBe('');
      // @ts-ignore - intentionally passing null to exercise branch
      expect(SsoService.cleanCertificate(null)).toBeNull();
    });

    it('converts escaped sequences and removes invalid chars', () => {
      const input = "-----BEGIN\\nCERT:ABCD+/=\\r\\nEND\\n$%!\\t\\\\";
      const cleaned = SsoService.cleanCertificate(input);
      // Should contain allowed characters and normalized newlines
      expect(cleaned).toContain('-----BEGIN');
      expect(cleaned).toContain('CERT');
      expect(cleaned).toContain('\n');
      expect(cleaned).toContain('END');
      // Disallowed symbols like $%! should be removed
      expect(cleaned).not.toContain('$');
      expect(cleaned).not.toContain('%');
      // Backslashes should be removed
      expect(cleaned).not.toContain('\\');
    });
  });

  describe('buildSsoConfigCsv', () => {
    it('builds CSV for new OAuth configuration and includes certificate cleaned', () => {
      const form: SsoService.SsoConfigFormData = {
        provider_id: 'Google',
        auth_protocol: 'OAuth 2.0',
        client_id: 'cid',
        client_secret: 'csecret',
        redirect_url: 'https://app/cb',
        tenant_id: 'tenant1',
        certificate: 'ABCD\\n----',
      };

      const { headers, row } = SsoService.buildSsoConfigCsv(form, 'n');

      expect(headers).toEqual(expect.stringContaining('provider_id'));
      expect(headers).toEqual(expect.stringContaining('auth_protocol'));
      expect(headers).toEqual(expect.stringContaining('client_id'));
      expect(row).toEqual(expect.stringContaining("'cid'"));
      expect(row).toEqual(expect.stringContaining("'csecret'"));
      // Certificate should be present and quoted
      expect(headers).toEqual(expect.stringContaining('certificate'));
      expect(row).toEqual(expect.stringContaining('\''));
    });

    it('builds CSV when provider_id missing (providerId null) for new op', () => {
      const form: any = { auth_protocol: 'OAuth 2.0', client_id: 'c1' };
      const { headers } = SsoService.buildSsoConfigCsv(form, 'n');
      // provider_id should not be present when provider_id is missing on the form
      expect(headers).not.toContain('provider_id');
      expect(headers).toContain('auth_protocol');
    });

    it('update with unknown protocol includes provided oauth fields (else branch)', () => {
      const form: any = { provider_id: 'Google', auth_protocol: 'CustomProto', client_id: 'cidX', certificate: 'C\nX', config_id: 'cfg-x' };
      const { headers, row } = SsoService.buildSsoConfigCsv(form, 'u');
      // Should include client_id and certificate (cleaned and quoted)
      expect(headers).toContain('client_id');
      expect(row).toContain("'cidX'");
      expect(headers).toContain('certificate');
      expect(row).toContain("'C");
    });

    it('builds CSV for update OAuth: certificate should be NULL', () => {
      const form: SsoService.SsoConfigFormData = {
        provider_id: 'Microsoft',
        auth_protocol: 'OAuth 2.0',
        client_id: 'cid2',
        client_secret: 'secret2',
        redirect_url: 'https://app/cb2',
        config_id: 'cfg-1',
      };

      const { headers, row } = SsoService.buildSsoConfigCsv(form, 'u');

      expect(headers).toEqual(expect.stringContaining('certificate'));
      // For update with OAuth, certificate column must contain literal NULL
      expect(row).toEqual(expect.stringContaining('NULL'));
      expect(row).toEqual(expect.stringContaining("'cid2'"));
    });

    it('builds CSV for update SAML: certificate included and oauth fields NULL', () => {
      const form: SsoService.SsoConfigFormData = {
        provider_id: 'Microsoft',
        auth_protocol: 'SAML 2.0',
        certificate: 'CERT\\nDATA',
        config_id: 'cfg-2',
      };

      const { headers, row } = SsoService.buildSsoConfigCsv(form, 'u');

      expect(headers).toEqual(expect.stringContaining('certificate'));
      // OAuth-specific columns should be present but set to NULL in row
      expect(row).toEqual(expect.stringContaining('NULL'));
      // Cleaned certificate should be quoted in the row
      expect(row).toEqual(expect.stringContaining("'CERT"));
    });

    it('throws when update operation has no config_id (buildInitialCsvColumns throws)', () => {
      const form: SsoService.SsoConfigFormData = {
        provider_id: 'Microsoft',
        auth_protocol: 'SAML 2.0',
        certificate: 'CERT',
      };

      expect(() => SsoService.buildSsoConfigCsv(form, 'u')).toThrow('id is required for update/delete operations');
    });
  });

  describe('saveSsoConfig', () => {
    it('calls createSaveApiBody and makeSaveApiCall and returns response', async () => {
      const form: SsoService.SsoConfigFormData = {
        provider_id: 'Microsoft',
        auth_protocol: 'SAML 2.0',
        certificate: 'CERT',
        config_id: 'cfg-42',
      };

      const response = await SsoService.saveSsoConfig(form, 'u');

      expect(ServiceUtils.createSaveApiBody).toHaveBeenCalled();
      expect(ServiceUtils.makeSaveApiCall).toHaveBeenCalled();
      expect(ServiceUtils.logSaveSuccess).toHaveBeenCalledWith('SSO configuration', form.provider_id ?? 'new', expect.any(Object));
      expect(response).toEqual(expect.objectContaining({ status: 'Ok' }));
    });
  });
});
