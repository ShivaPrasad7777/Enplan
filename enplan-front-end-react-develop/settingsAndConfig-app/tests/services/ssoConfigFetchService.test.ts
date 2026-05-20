import { jest } from '@jest/globals';

// Mock external dependencies used by the module under test.
jest.mock('commonApp/apiServiceUtils', () => ({
  parseCsvToDtos: jest.fn(),
  createSqlQueryConfig: jest.fn()
}));

jest.mock('../../src/services/fetchServiceHelper', () => ({
  executeQueryAndParse: jest.fn()
}));

import { createSqlQueryConfig, parseCsvToDtos } from 'commonApp/apiServiceUtils';
import { executeQueryAndParse } from '../../src/services/fetchServiceHelper';
import * as service from '../../src/services/ssoConfigFetchService';
import type { SsoConfigDto, SsoConfigModel } from '../../src/services/ssoConfigFetchService';

describe('ssoConfigFetchService', () => {
  let consoleLogSpy: any;
  let consoleErrorSpy: any;

  beforeEach(() => {
    jest.clearAllMocks();
    (createSqlQueryConfig as jest.Mock).mockReturnValue({ mocked: true });
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
  });

  describe('fetchSsoConfigsFromApi', () => {
    it('calls createSqlQueryConfig with correct parameters', async () => {
      (executeQueryAndParse as jest.Mock).mockResolvedValue([]);

      await service.fetchSsoConfigsFromApi();

      expect(createSqlQueryConfig).toHaveBeenCalledWith(
        'sso_config',
        'sso_config',
        expect.any(Array),
        expect.objectContaining({
          conditionOperator: 0,
          filters: []
        })
      );
    });

    it('calls executeQueryAndParse with correct parameters', async () => {
      (executeQueryAndParse as jest.Mock).mockResolvedValue([]);

      await service.fetchSsoConfigsFromApi();

      expect(executeQueryAndParse).toHaveBeenCalledWith(
        expect.any(Object),
        'sso_config',
        expect.any(Function),
        expect.any(Function)
      );
    });

    it('uses mapRecordsToModels path when records are returned', async () => {
      const mockDto: SsoConfigDto = {
        config_id: '1',
        provider_id: 'provider-1',
        client_id: 'client-1',
        client_secret: 'secret-1',
        idp_url: 'https://idp.example.com',
        certificate: 'cert-1',
        redirect_url: 'https://redirect.example.com',
        tenant_id: 'tenant-1',
        auth_protocol: 'SAML',
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-02T00:00:00Z'
      };

      (executeQueryAndParse as jest.Mock).mockImplementation((...args: any[]) => {
        const mapRecordsToModels = args[2];
        return mapRecordsToModels([mockDto]);
      });

      const result = await service.fetchSsoConfigsFromApi();

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        config_id: '1',
        provider_id: 'provider-1',
        client_id: 'client-1',
        client_secret: 'secret-1',
        idp_url: 'https://idp.example.com',
        certificate: 'cert-1',
        redirect_url: 'https://redirect.example.com',
        tenant_id: 'tenant-1',
        auth_protocol: 'SAML',
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-02T00:00:00Z'
      });
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'fetchSsoConfigsFromApi: Mapped models from records:',
        expect.arrayContaining([expect.objectContaining({ config_id: '1' })])
      );
    });

    it('uses parseAndMapData path when CSV data is returned', async () => {
      const mockDto: SsoConfigDto = {
        config_id: '2',
        provider_id: 'provider-2',
        client_id: 'client-2',
        client_secret: 'secret-2',
        idp_url: 'https://idp2.example.com',
        certificate: 'cert-2',
        redirect_url: 'https://redirect2.example.com',
        tenant_id: 'tenant-2',
        auth_protocol: 'OIDC',
        created_at: '2024-01-03T00:00:00Z',
        updated_at: '2024-01-04T00:00:00Z'
      };

      (parseCsvToDtos as jest.Mock).mockReturnValue([mockDto]);

      (executeQueryAndParse as jest.Mock).mockImplementation((...args: any[]) => {
        const parseCsvAndMap = args[3];
        if (parseCsvAndMap) {
          return parseCsvAndMap(['header|line1', 'data|line2']);
        }
        return [];
      });

      const result = await service.fetchSsoConfigsFromApi();

      expect(result).toHaveLength(1);
      expect(result[0].config_id).toBe('2');
      expect(result[0].auth_protocol).toBe('OIDC');
      expect(parseCsvToDtos).toHaveBeenCalled();
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'fetchSsoConfigsFromApi: parsed DTOs:',
        expect.arrayContaining([expect.objectContaining({ config_id: '2' })])
      );
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'fetchSsoConfigsFromApi: mapped models:',
        expect.arrayContaining([expect.objectContaining({ config_id: '2' })])
      );
    });

    it('handles empty records array', async () => {
      (executeQueryAndParse as jest.Mock).mockImplementation(
        (_queryConfig: any, _key: any, mapRecordsToModels: any) => {
          return mapRecordsToModels([]);
        }
      );

      const result = await service.fetchSsoConfigsFromApi();

      expect(result).toEqual([]);
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'fetchSsoConfigsFromApi: Mapped models from records:',
        []
      );
    });

    it('handles empty CSV data', async () => {
      (parseCsvToDtos as jest.Mock).mockReturnValue([]);

      (executeQueryAndParse as jest.Mock).mockImplementation(
        (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap?: any) => {
          if (parseCsvAndMap) {
            return parseCsvAndMap(['header']);
          }
          return [];
        }
      );

      const result = await service.fetchSsoConfigsFromApi();

      expect(result).toEqual([]);
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'fetchSsoConfigsFromApi: parsed DTOs:',
        []
      );
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'fetchSsoConfigsFromApi: mapped models:',
        []
      );
    });

    it('handles multiple records', async () => {
      const mockDtos: SsoConfigDto[] = [
        {
          config_id: '1',
          provider_id: 'provider-1',
          client_id: 'client-1',
          client_secret: 'secret-1',
          idp_url: 'https://idp1.example.com',
          certificate: 'cert-1',
          redirect_url: 'https://redirect1.example.com',
          tenant_id: 'tenant-1',
          auth_protocol: 'SAML',
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-02T00:00:00Z'
        },
        {
          config_id: '2',
          provider_id: 'provider-2',
          client_id: 'client-2',
          client_secret: 'secret-2',
          idp_url: 'https://idp2.example.com',
          certificate: 'cert-2',
          redirect_url: 'https://redirect2.example.com',
          tenant_id: 'tenant-2',
          auth_protocol: 'OIDC',
          created_at: '2024-01-03T00:00:00Z',
          updated_at: '2024-01-04T00:00:00Z'
        }
      ];

      (executeQueryAndParse as jest.Mock).mockImplementation(
        (_queryConfig: any, _key: any, mapRecordsToModels: any) => {
          return mapRecordsToModels(mockDtos);
        }
      );

      const result = await service.fetchSsoConfigsFromApi();

      expect(result).toHaveLength(2);
      expect(result[0].config_id).toBe('1');
      expect(result[1].config_id).toBe('2');
    });

    it('propagates errors from executeQueryAndParse', async () => {
      const error = new Error('API call failed');
      (executeQueryAndParse as jest.Mock).mockRejectedValue(error);

      await expect(service.fetchSsoConfigsFromApi()).rejects.toThrow('API call failed');
    });
  });

  describe('parseAndMapData', () => {
    it('maps all fields correctly from CSV data', async () => {
      const mockDto: SsoConfigDto = {
        config_id: '3',
        provider_id: 'provider-3',
        client_id: 'client-3',
        client_secret: 'secret-3',
        idp_url: 'https://idp3.example.com',
        certificate: 'cert-3',
        redirect_url: 'https://redirect3.example.com',
        tenant_id: 'tenant-3',
        auth_protocol: 'OAuth2',
        created_at: '2024-01-05T00:00:00Z',
        updated_at: '2024-01-06T00:00:00Z'
      };

      (parseCsvToDtos as jest.Mock).mockReturnValue([mockDto]);

      (executeQueryAndParse as jest.Mock).mockImplementation(
        (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap?: any) => {
          if (parseCsvAndMap) {
            return parseCsvAndMap(['header|line1', 'data|line2']);
          }
          return [];
        }
      );

      const result = await service.fetchSsoConfigsFromApi();

      expect(result[0]).toMatchObject({
        config_id: '3',
        provider_id: 'provider-3',
        client_id: 'client-3',
        client_secret: 'secret-3',
        idp_url: 'https://idp3.example.com',
        certificate: 'cert-3',
        redirect_url: 'https://redirect3.example.com',
        tenant_id: 'tenant-3',
        auth_protocol: 'OAuth2',
        created_at: '2024-01-05T00:00:00Z',
        updated_at: '2024-01-06T00:00:00Z'
      });
    });

    it('handles null and undefined values by converting to empty strings', async () => {
      (parseCsvToDtos as jest.Mock).mockImplementation(
        (_csvData: any, _headerMapping: any, transform: any) => {
          const raw = {
            config_id: null,
            provider_id: undefined,
            client_id: null,
            client_secret: undefined,
            idp_url: null,
            certificate: undefined,
            redirect_url: null,
            tenant_id: undefined,
            auth_protocol: null,
            created_at: undefined,
            updated_at: null
          };
          return [transform(raw)];
        }
      );

      (executeQueryAndParse as jest.Mock).mockImplementation(
        (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap?: any) => {
          if (parseCsvAndMap) {
            return parseCsvAndMap(['header|line1']);
          }
          return [];
        }
      );

      const result = await service.fetchSsoConfigsFromApi();

      expect(result).toHaveLength(1);
      expect(result[0].config_id).toBe('');
      expect(result[0].provider_id).toBe('');
      expect(result[0].client_id).toBe('');
      expect(result[0].client_secret).toBe('');
      expect(result[0].idp_url).toBe('');
      expect(result[0].certificate).toBe('');
      expect(result[0].redirect_url).toBe('');
      expect(result[0].tenant_id).toBe('');
      expect(result[0].auth_protocol).toBe('');
      expect(result[0].created_at).toBe('');
      expect(result[0].updated_at).toBe('');
    });

    it('handles mixed null and defined values', async () => {
      (parseCsvToDtos as jest.Mock).mockImplementation(
        (_csvData: any, _headerMapping: any, transform: any) => {
          const raw = {
            config_id: '123',
            provider_id: null,
            client_id: 'client-abc',
            client_secret: undefined,
            idp_url: 'https://idp.example.com',
            certificate: null,
            redirect_url: 'https://redirect.example.com',
            tenant_id: 'tenant-xyz',
            auth_protocol: undefined,
            created_at: '2024-01-01T00:00:00Z',
            updated_at: null
          };
          return [transform(raw)];
        }
      );

      (executeQueryAndParse as jest.Mock).mockImplementation(
        (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap?: any) => {
          if (parseCsvAndMap) {
            return parseCsvAndMap(['header|line1']);
          }
          return [];
        }
      );

      const result = await service.fetchSsoConfigsFromApi();

      expect(result).toHaveLength(1);
      expect(result[0].config_id).toBe('123');
      expect(result[0].provider_id).toBe('');
      expect(result[0].client_id).toBe('client-abc');
      expect(result[0].client_secret).toBe('');
      expect(result[0].idp_url).toBe('https://idp.example.com');
      expect(result[0].certificate).toBe('');
      expect(result[0].redirect_url).toBe('https://redirect.example.com');
      expect(result[0].tenant_id).toBe('tenant-xyz');
      expect(result[0].auth_protocol).toBe('');
      expect(result[0].created_at).toBe('2024-01-01T00:00:00Z');
      expect(result[0].updated_at).toBe('');
    });

    it('calls parseCsvToDtos with correct header mapping', async () => {
      (parseCsvToDtos as jest.Mock).mockReturnValue([]);

      (executeQueryAndParse as jest.Mock).mockImplementation(
        (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap?: any) => {
          if (parseCsvAndMap) {
            return parseCsvAndMap(['header|line1']);
          }
          return [];
        }
      );

      await service.fetchSsoConfigsFromApi();

      expect(parseCsvToDtos).toHaveBeenCalledWith(
        ['header|line1'],
        {
          config_id: 'config_id',
          provider_id: 'provider_id',
          client_id: 'client_id',
          client_secret: 'client_secret',
          idp_url: 'idp_url',
          certificate: 'certificate',
          redirect_url: 'redirect_url',
          tenant_id: 'tenant_id',
          auth_protocol: 'auth_protocol',
          created_at: 'created_at',
          updated_at: 'updated_at'
        },
        expect.any(Function)
      );
    });

    it('maps multiple DTOs from CSV data', async () => {
      const mockDtos: SsoConfigDto[] = [
        {
          config_id: '1',
          provider_id: 'provider-1',
          client_id: 'client-1',
          client_secret: 'secret-1',
          idp_url: 'https://idp1.example.com',
          certificate: 'cert-1',
          redirect_url: 'https://redirect1.example.com',
          tenant_id: 'tenant-1',
          auth_protocol: 'SAML',
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-02T00:00:00Z'
        },
        {
          config_id: '2',
          provider_id: 'provider-2',
          client_id: 'client-2',
          client_secret: 'secret-2',
          idp_url: 'https://idp2.example.com',
          certificate: 'cert-2',
          redirect_url: 'https://redirect2.example.com',
          tenant_id: 'tenant-2',
          auth_protocol: 'OIDC',
          created_at: '2024-01-03T00:00:00Z',
          updated_at: '2024-01-04T00:00:00Z'
        }
      ];

      (parseCsvToDtos as jest.Mock).mockReturnValue(mockDtos);

      (executeQueryAndParse as jest.Mock).mockImplementation(
        (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap?: any) => {
          if (parseCsvAndMap) {
            return parseCsvAndMap(['header|line1', 'data|line2', 'data|line3']);
          }
          return [];
        }
      );

      const result = await service.fetchSsoConfigsFromApi();

      expect(result).toHaveLength(2);
      expect(result[0].config_id).toBe('1');
      expect(result[1].config_id).toBe('2');
    });
  });

  describe('mapDtoToModel', () => {
    it('maps all DTO fields to model correctly', async () => {
      const mockDto: SsoConfigDto = {
        config_id: 'test-id',
        provider_id: 'test-provider',
        client_id: 'test-client',
        client_secret: 'test-secret',
        idp_url: 'https://test-idp.com',
        certificate: 'test-cert',
        redirect_url: 'https://test-redirect.com',
        tenant_id: 'test-tenant',
        auth_protocol: 'SAML',
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-02T00:00:00Z'
      };

      (executeQueryAndParse as jest.Mock).mockImplementation(
        (_queryConfig: any, _key: any, mapRecordsToModels: any) => {
          return mapRecordsToModels([mockDto]);
        }
      );

      const result = await service.fetchSsoConfigsFromApi();

      expect(result[0]).toEqual({
        config_id: 'test-id',
        provider_id: 'test-provider',
        client_id: 'test-client',
        client_secret: 'test-secret',
        idp_url: 'https://test-idp.com',
        certificate: 'test-cert',
        redirect_url: 'https://test-redirect.com',
        tenant_id: 'test-tenant',
        auth_protocol: 'SAML',
        created_at: '2024-01-01T00:00:00Z',
        updated_at: '2024-01-02T00:00:00Z'
      });
    });

    it('handles empty string values', async () => {
      const mockDto: SsoConfigDto = {
        config_id: '',
        provider_id: '',
        client_id: '',
        client_secret: '',
        idp_url: '',
        certificate: '',
        redirect_url: '',
        tenant_id: '',
        auth_protocol: '',
        created_at: '',
        updated_at: ''
      };

      (executeQueryAndParse as jest.Mock).mockImplementation(
        (_queryConfig: any, _key: any, mapRecordsToModels: any) => {
          return mapRecordsToModels([mockDto]);
        }
      );

      const result = await service.fetchSsoConfigsFromApi();

      expect(result[0].config_id).toBe('');
      expect(result[0].provider_id).toBe('');
      expect(result[0].client_id).toBe('');
    });
  });

  describe('mapRecordsToModels', () => {
    it('maps array of records and logs to console', async () => {
      const mockDtos: SsoConfigDto[] = [
        {
          config_id: '1',
          provider_id: 'provider-1',
          client_id: 'client-1',
          client_secret: 'secret-1',
          idp_url: 'https://idp1.example.com',
          certificate: 'cert-1',
          redirect_url: 'https://redirect1.example.com',
          tenant_id: 'tenant-1',
          auth_protocol: 'SAML',
          created_at: '2024-01-01T00:00:00Z',
          updated_at: '2024-01-02T00:00:00Z'
        }
      ];

      (executeQueryAndParse as jest.Mock).mockImplementation(
        (_queryConfig: any, _key: any, mapRecordsToModels: any) => {
          return mapRecordsToModels(mockDtos);
        }
      );

      const result = await service.fetchSsoConfigsFromApi();

      expect(result).toHaveLength(1);
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'fetchSsoConfigsFromApi: Mapped models from records:',
        expect.arrayContaining([expect.objectContaining({ config_id: '1' })])
      );
    });

    it('handles empty array', async () => {
      (executeQueryAndParse as jest.Mock).mockImplementation(
        (_queryConfig: any, _key: any, mapRecordsToModels: any) => {
          return mapRecordsToModels([]);
        }
      );

      const result = await service.fetchSsoConfigsFromApi();

      expect(result).toEqual([]);
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'fetchSsoConfigsFromApi: Mapped models from records:',
        []
      );
    });
  });

  describe('edge cases and error handling', () => {
    it('handles executeQueryAndParse returning empty array directly', async () => {
      (executeQueryAndParse as jest.Mock).mockResolvedValue([]);

      const result = await service.fetchSsoConfigsFromApi();

      expect(result).toEqual([]);
    });

    it('handles parseCsvToDtos throwing an error', async () => {
      const error = new Error('CSV parsing failed');
      (parseCsvToDtos as jest.Mock).mockImplementation(() => {
        throw error;
      });

      (executeQueryAndParse as jest.Mock).mockImplementation(
        (_queryConfig: any, _key: any, _mapRecordsToModels: any, parseCsvAndMap?: any) => {
          if (parseCsvAndMap) {
            return parseCsvAndMap(['header|line1']);
          }
          return [];
        }
      );

      await expect(service.fetchSsoConfigsFromApi()).rejects.toThrow('CSV parsing failed');
    });

    it('handles invalid record data gracefully', async () => {
      (executeQueryAndParse as jest.Mock).mockImplementation(
        (_queryConfig: any, _key: any, mapRecordsToModels: any) => {
          // Pass invalid data that might cause issues
          return mapRecordsToModels([{ invalid: 'data' } as any]);
        }
      );

      const result = await service.fetchSsoConfigsFromApi();

      // Should still map, but with undefined/empty values
      expect(result).toHaveLength(1);
      expect(result[0].config_id).toBeUndefined();
    });

    it('verifies ssoConfigColumns structure is used in createSqlQueryConfig', async () => {
      (executeQueryAndParse as jest.Mock).mockResolvedValue([]);

      await service.fetchSsoConfigsFromApi();

      const columnsArg = (createSqlQueryConfig as jest.Mock).mock.calls[0][2];
      expect(columnsArg).toBeInstanceOf(Array);
      expect(columnsArg.length).toBe(11); // All 11 columns
      expect(columnsArg[0]).toMatchObject({
        dboName: 'sso_config',
        columnName: 'config_id',
        dataType: 'SERIAL',
        aliasName: 'config_id',
        output: true
      });
      expect(columnsArg[1]).toMatchObject({
        dboName: 'sso_config',
        columnName: 'provider_id',
        dataType: 'string',
        aliasName: 'provider_id',
        output: true
      });
    });

    it('verifies ssoConfigSearchFilter is used in createSqlQueryConfig', async () => {
      (executeQueryAndParse as jest.Mock).mockResolvedValue([]);

      await service.fetchSsoConfigsFromApi();

      const searchFilterArg = (createSqlQueryConfig as jest.Mock).mock.calls[0][3];
      expect(searchFilterArg).toEqual({
        conditionOperator: 0,
        filters: []
      });
    });
  });
});

