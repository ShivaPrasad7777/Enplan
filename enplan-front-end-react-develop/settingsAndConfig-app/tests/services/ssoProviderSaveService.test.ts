import { jest } from '@jest/globals';

// Mock service utilities used by entitySaveHelper and ssoProviderSaveService
jest.mock('../../src/services/serviceUtils', () => ({
  createSaveApiBody: jest.fn((headers: string, row: string, tableName: string, uniqueColumn: string) => ({
    tableName,
    csvData: [headers, row],
    hasHeaders: true,
    uniqueColumn,
  })),
  makeSaveApiCall: jest.fn(async (body: any, operationName: string) => ({ body, operationName })),
  logOperationStart: jest.fn(),
  logCsvData: jest.fn(),
  logOperationEnd: jest.fn(),
  logSaveSuccess: jest.fn(),
}));

import { buildSsoProviderCsv, saveSsoProvider, toggleSsoProviderEnable } from '../../src/services/ssoProviderSaveService';
import * as serviceUtils from '../../src/services/serviceUtils';
import { quoteString } from '../../src/utils/saveServiceUtils';

describe('ssoProviderSaveService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('buildSsoProviderCsv', () => {
    it('builds csv for update op with id present', () => {
      const form = { provider_id: '10', name: "ACME", description: "desc", is_active: false, is_enable: true } as any;
      const { headers, row } = buildSsoProviderCsv(form, 'u');

      expect(headers).toBe('_ops|provider_id|name|description|is_active|is_enable');
      expect(row).toBe(`u|10|${quoteString('ACME')}|${quoteString('desc')}|false|true`);
      expect(serviceUtils.logOperationStart).toHaveBeenCalledWith('BUILD SSO PROVIDER CSV', expect.any(Object));
      expect(serviceUtils.logCsvData).toHaveBeenCalledWith(headers, row);
      expect(serviceUtils.logOperationEnd).toHaveBeenCalledWith(24);
    });

    it('uses default flags when flags omitted and op new', () => {
      const form = { name: 'NewCo' } as any;
      const { headers, row } = buildSsoProviderCsv(form, 'n');

      expect(headers).toBe('_ops|provider_id|name|is_active|is_enable');
      expect(row).toBe(`n||${quoteString('NewCo')}|true|true`);
    });

    it('allows using name as unique when id missing for update', () => {
      const form = { name: 'UseName' } as any;
      const { headers } = buildSsoProviderCsv(form, 'u', true);
      // when using name as unique the provider_id column is omitted and name included
      expect(headers).toBe('_ops|name|is_active|is_enable');
    });

    it('throws when required name field missing', () => {
      const form = { description: 'no name' } as any;
      expect(() => buildSsoProviderCsv(form as any, 'n')).toThrow('name is required');
    });
  });

  describe('saveSsoProvider', () => {
    it('calls saveEntity and constructs body with id when provided', async () => {
      const form = { provider_id: '55', name: 'SaveMe', is_active: true } as any;
      const resp = await saveSsoProvider(form, 'u', false);

      // makeSaveApiCall mock returns an object with body and operationName
      expect(serviceUtils.makeSaveApiCall).toHaveBeenCalled();
      const createArgs = (serviceUtils.createSaveApiBody as jest.Mock).mock.calls[0];
      expect(createArgs[2]).toBe('sso_provider');
      expect(createArgs[3]).toBe('provider_id');
      // Response should include operationName containing 'Save sso_provider'
      expect(resp).toBeDefined();
    });

    it('uses name as unique when id missing and useNameAsUnique true', async () => {
      const form = { name: 'UniqueName' } as any;
      await saveSsoProvider(form, 'u', true);

      const createArgs = (serviceUtils.createSaveApiBody as jest.Mock).mock.calls[0];
      expect(createArgs[3]).toBe('name');
    });

    it('throws when id missing for update and not using name-as-unique', async () => {
      const form = { name: 'Fallback' } as any;
      await expect(saveSsoProvider(form, 'u')).rejects.toThrow(/provider_id is required for update\/delete operations unless using name as unique column/);
    });
  });

  describe('toggleSsoProviderEnable', () => {
    it('builds toggle csv and calls api with true/false', async () => {
      const respTrue = await toggleSsoProviderEnable('77', true as any);
      expect(serviceUtils.logOperationStart).toHaveBeenCalledWith('TOGGLE SSO PROVIDER ENABLE', expect.any(Object));
      expect(serviceUtils.logCsvData).toHaveBeenCalledWith('_ops|provider_id|is_enable', 'u|77|true');
      expect(serviceUtils.makeSaveApiCall).toHaveBeenCalled();
      expect(respTrue).toBeDefined();

      const respFalse = await toggleSsoProviderEnable('88', false as any);
      expect(serviceUtils.logCsvData).toHaveBeenCalledWith('_ops|provider_id|is_enable', 'u|88|false');
      expect(respFalse).toBeDefined();
    });
  });
});
