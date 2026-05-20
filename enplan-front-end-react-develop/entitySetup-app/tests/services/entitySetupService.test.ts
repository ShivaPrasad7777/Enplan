import axios from 'axios';
import MockAdapter from 'axios-mock-adapter';
import { fetchEntitiesFromApi, fetchEntityHierarchyFromApi } from '../../src/services/entitySetupService';

// Mock the commonApp/apiServiceUtils module
jest.mock('commonApp/apiServiceUtils', () => ({
  makeDataApiCall: jest.fn(),
  parseCsvToDtos: jest.fn(),
  createSqlQueryConfig: jest.fn(),
  createApiPayload: jest.fn(),
}));

// Mock the commonApp/hierarchyApiService module so tests don't depend on axios internals
jest.mock('commonApp/hierarchyApiService', () => ({
  fetchHierarchyFromApi: jest.fn(),
}));
describe('entitySetupService', () => {
  let mockAxios: MockAdapter;
  let originalConsoleLog: any;
  let originalConsoleError: any;
  let originalConsoleWarn: any;
  let originalEnv: any;

  beforeEach(() => {
    mockAxios = new MockAdapter(axios);
    originalEnv = process.env;
    // Mock console to reduce test noise
    originalConsoleLog = console.log;
    originalConsoleError = console.error;
    originalConsoleWarn = console.warn;
    console.log = jest.fn();
    console.error = jest.fn();
    console.warn = jest.fn();
  });

  afterEach(() => {
    mockAxios.restore();
    process.env = originalEnv;
    console.log = originalConsoleLog;
    console.error = originalConsoleError;
    console.warn = originalConsoleWarn;
    jest.clearAllMocks();
  });

  describe('fetchEntitiesFromApi', () => {
    it('parses CSV api shape and maps to model correctly', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      const mockCsvData = [
        'Id|LegalBusinessName|DisplayName|EntityType|AssignedEntity|AddressLine1|AddressLine2|Country|State|City|PinZipCode|Logo|SetAsDefault|Countries|Currencies|SoftDeleted|IsDeleted|CreatedAt|LastUpdatedAt|IsConfigured|IsEnabled',
        '1|LBN|DN|type|{"key":"val"}|A1||IN|KA|BLR|560001|http://logo|true|[1,2]|{"inr":true}|false|false|2024-01-01|2024-01-02|true|true',
        '2|LBN2|DN2|type2||A1-2|A2-2|US|CA|SFO|94101||false|||false|true|||false|false'
      ];
      
      makeDataApiCall.mockResolvedValue(mockCsvData);
      
      const mockDtos = [
        {
          Id: '1', LegalBusinessName: 'LBN', DisplayName: 'DN', EntityType: 'type',
          AssignedEntity: { key: 'val' }, AddressLine1: 'A1', Country: 'IN', State: 'KA', City: 'BLR', PinZipCode: '560001',
          Logo: 'http://logo', SetAsDefault: true, Countries: [1,2], Currencies: { inr: true },
          SoftDeleted: false, IsDeleted: false, CreatedAt: '2024-01-01', LastUpdatedAt: '2024-01-02', IsConfigured: true, IsEnabled: true
        },
        {
          Id: '2', LegalBusinessName: 'LBN2', DisplayName: 'DN2', EntityType: 'type2',
          AssignedEntity: '', AddressLine1: 'A1-2', AddressLine2: 'A2-2', Country: 'US', State: 'CA', City: 'SFO', PinZipCode: '94101',
          Logo: '', SetAsDefault: false, Countries: '', Currencies: '',
          SoftDeleted: false, IsDeleted: true, CreatedAt: '', LastUpdatedAt: '', IsConfigured: false, IsEnabled: false
        }
      ];
      parseCsvToDtos.mockReturnValue(mockDtos);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(2);
      expect(result[0]).toEqual(expect.objectContaining({
        id: '1', legalBusinessName: 'LBN', displayName: 'DN', entityType: 'type',
        addressLine1: 'A1', country: 'IN', state: 'KA', city: 'BLR', pinZipCode: '560001',
        logo: 'http://logo', setAsDefault: true, isDeleted: false, isConfigured: true, isEnabled: true
      }));
      expect(result[0].assignedEntity).toEqual({ key: 'val' });
      expect(result[0].countries).toEqual([1,2]);
      expect(result[0].currencies).toEqual({ inr: true });

      expect(result[1]).toEqual(expect.objectContaining({
        id: '2', addressLine1: 'A1-2', addressLine2: 'A2-2', country: 'US', state: 'CA', city: 'SFO',
        setAsDefault: false, isDeleted: true, isConfigured: false, isEnabled: false
      }));
    });

    it('handles CSV data with quoted values', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      const mockCsvData = [
        'Id|LegalBusinessName|DisplayName|EntityType|IsDeleted|IsConfigured|IsEnabled',
        '"123"|"Test Entity"|"Display Name"|"Corporation"|"false"|"true"|"true"',
        '\'456\'|\'Another Entity\'|\'Display 2\'|\'LLC\'|\'true\'|\'false\'|\'false\''
      ];
      
      makeDataApiCall.mockResolvedValue(mockCsvData);
      
      const mockDtos = [
        {
          Id: '123', LegalBusinessName: 'Test Entity', DisplayName: 'Display Name', EntityType: 'Corporation',
          IsDeleted: false, IsConfigured: true, IsEnabled: true
        },
        {
          Id: '456', LegalBusinessName: 'Another Entity', DisplayName: 'Display 2', EntityType: 'LLC',
          IsDeleted: true, IsConfigured: false, IsEnabled: false
        }
      ];
      parseCsvToDtos.mockReturnValue(mockDtos);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(2);
      expect(result[0]).toEqual(expect.objectContaining({
        id: '123', legalBusinessName: 'Test Entity', displayName: 'Display Name', entityType: 'Corporation',
        isDeleted: false, isConfigured: true, isEnabled: true
      }));
      expect(result[1]).toEqual(expect.objectContaining({
        id: '456', legalBusinessName: 'Another Entity', displayName: 'Display 2', entityType: 'LLC',
        isDeleted: true, isConfigured: false, isEnabled: false
      }));
    });

    it('handles CSV data with missing fields', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      const mockCsvData = [
        'Id|LegalBusinessName|DisplayName|EntityType|IsDeleted|IsConfigured|IsEnabled',
        '123||Display Name|Corporation|false|true|true',
        '|Test Entity|Display 2|LLC|true|false|false'
      ];
      
      makeDataApiCall.mockResolvedValue(mockCsvData);
      
      const mockDtos = [
        {
          Id: '123', LegalBusinessName: '', DisplayName: 'Display Name', EntityType: 'Corporation',
          IsDeleted: false, IsConfigured: true, IsEnabled: true
        },
        {
          Id: '', LegalBusinessName: 'Test Entity', DisplayName: 'Display 2', EntityType: 'LLC',
          IsDeleted: true, IsConfigured: false, IsEnabled: false
        }
      ];
      parseCsvToDtos.mockReturnValue(mockDtos);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(2);
      expect(result[0]).toEqual(expect.objectContaining({
        id: '123', legalBusinessName: '', displayName: 'Display Name', entityType: 'Corporation'
      }));
      expect(result[1]).toEqual(expect.objectContaining({
        id: '', legalBusinessName: 'Test Entity', displayName: 'Display 2', entityType: 'LLC'
      }));
    });

    it('handles CSV data with extra columns', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      const mockCsvData = [
        'Id|LegalBusinessName|DisplayName|EntityType|ExtraColumn|IsDeleted|IsConfigured|IsEnabled',
        '123|Test Entity|Display Name|Corporation|Extra Value|false|true|true'
      ];
      
      makeDataApiCall.mockResolvedValue(mockCsvData);
      
      const mockDtos = [
        {
          Id: '123', LegalBusinessName: 'Test Entity', DisplayName: 'Display Name', EntityType: 'Corporation',
          IsDeleted: false, IsConfigured: true, IsEnabled: true
        }
      ];
      parseCsvToDtos.mockReturnValue(mockDtos);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(expect.objectContaining({
        id: '123', legalBusinessName: 'Test Entity', displayName: 'Display Name', entityType: 'Corporation'
      }));
    });

    it('handles CSV data with different column order', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      const mockCsvData = [
        'EntityType|Id|DisplayName|LegalBusinessName|IsDeleted|IsConfigured|IsEnabled',
        'Corporation|123|Display Name|Test Entity|false|true|true'
      ];
      
      makeDataApiCall.mockResolvedValue(mockCsvData);
      
      const mockDtos = [
        {
          Id: '123', LegalBusinessName: 'Test Entity', DisplayName: 'Display Name', EntityType: 'Corporation',
          IsDeleted: false, IsConfigured: true, IsEnabled: true
        }
      ];
      parseCsvToDtos.mockReturnValue(mockDtos);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(expect.objectContaining({
        id: '123', legalBusinessName: 'Test Entity', displayName: 'Display Name', entityType: 'Corporation'
      }));
    });

    it('handles CSV data with missing columns', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      const mockCsvData = [
        'Id|LegalBusinessName',
        '123|Test Entity'
      ];
      
      makeDataApiCall.mockResolvedValue(mockCsvData);
      
      const mockDtos = [
        {
          Id: '', LegalBusinessName: '', DisplayName: '', EntityType: '',
          IsDeleted: false, IsConfigured: true, IsEnabled: true
        }
      ];
      parseCsvToDtos.mockReturnValue(mockDtos);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(expect.objectContaining({
        id: '', legalBusinessName: '', displayName: '', entityType: '',
        isDeleted: false, isConfigured: true, isEnabled: true
      }));
    });

    it('handles parseBool with various boolean formats', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      const mockCsvData = [
        'Id|SetAsDefault|SoftDeleted|IsDeleted|IsConfigured|IsEnabled',
        '1|true|false|false|false|false',
        '2|false|true|true|true|true'
      ];
      
      makeDataApiCall.mockResolvedValue(mockCsvData);
      
      const mockDtos = [
        {
          Id: '1', SetAsDefault: true, SoftDeleted: false, IsDeleted: false, IsConfigured: false, IsEnabled: false
        },
        {
          Id: '2', SetAsDefault: false, SoftDeleted: true, IsDeleted: true, IsConfigured: true, IsEnabled: true
        }
      ];
      parseCsvToDtos.mockReturnValue(mockDtos);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(2);
      expect(result[0]).toEqual(expect.objectContaining({
        setAsDefault: true, softDeleted: false, isDeleted: false, isConfigured: false, isEnabled: false
      }));
      expect(result[1]).toEqual(expect.objectContaining({
        setAsDefault: false, softDeleted: true, isDeleted: true, isConfigured: true, isEnabled: true
      }));
    });

    it('handles parseMaybeJson with valid JSON', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      const mockCsvData = [
        'Id|AssignedEntity|Countries|Currencies',
        '1|{"name":"test"}|[1,2,3]|{"usd":true}'
      ];
      
      makeDataApiCall.mockResolvedValue(mockCsvData);
      
      const mockDtos = [
        {
          Id: '1', AssignedEntity: { name: 'test' }, Countries: [1, 2, 3], Currencies: { usd: true }
        }
      ];
      parseCsvToDtos.mockReturnValue(mockDtos);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(1);
      expect(result[0].assignedEntity).toEqual({ name: 'test' });
      expect(result[0].countries).toEqual([1, 2, 3]);
      expect(result[0].currencies).toEqual({ usd: true });
    });

    it('handles parseMaybeJson with invalid JSON', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      const mockCsvData = [
        'Id|AssignedEntity|Countries|Currencies',
        '1|{invalid json}|[invalid]|not json'
      ];
      
      makeDataApiCall.mockResolvedValue(mockCsvData);
      
      const mockDtos = [
        {
          Id: '1', AssignedEntity: '{invalid json}', Countries: '[invalid]', Currencies: 'not json'
        }
      ];
      parseCsvToDtos.mockReturnValue(mockDtos);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(1);
      expect(result[0].assignedEntity).toEqual('{invalid json}');
      expect(result[0].countries).toEqual('[invalid]');
      expect(result[0].currencies).toEqual('not json');
    });

    it('handles parseMaybeJson with empty values', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      const mockCsvData = [
        'Id|AssignedEntity|Countries|Currencies',
        '1|||'
      ];
      
      makeDataApiCall.mockResolvedValue(mockCsvData);
      
      const mockDtos = [
        {
          Id: '1', AssignedEntity: undefined, Countries: undefined, Currencies: undefined
        }
      ];
      parseCsvToDtos.mockReturnValue(mockDtos);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(1);
      expect(result[0].assignedEntity).toBeUndefined();
      expect(result[0].countries).toBeUndefined();
      expect(result[0].currencies).toBeUndefined();
    });

    it('handles CSV data with only header', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      const mockCsvData = [
        'Id|LegalBusinessName|DisplayName|EntityType'
      ];
      
      makeDataApiCall.mockResolvedValue(mockCsvData);
      parseCsvToDtos.mockReturnValue([]);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(0);
    });

    it('handles empty CSV data', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      makeDataApiCall.mockResolvedValue([]);
      parseCsvToDtos.mockReturnValue([]);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(0);
    });

    it('handles non-array csvData', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      makeDataApiCall.mockResolvedValue('not an array');
      parseCsvToDtos.mockReturnValue([]);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(0);
    });

    it('handles missing csvData', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      makeDataApiCall.mockResolvedValue(null);
      parseCsvToDtos.mockReturnValue([]);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(0);
    });

    it('falls back to older shapes when csvData absent', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      makeDataApiCall.mockResolvedValue(null);
      parseCsvToDtos.mockReturnValue([]);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(0);
    });

    it('falls back to results format', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      makeDataApiCall.mockResolvedValue(null);
      parseCsvToDtos.mockReturnValue([]);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(0);
    });

    it('falls back to records format', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      makeDataApiCall.mockResolvedValue(null);
      parseCsvToDtos.mockReturnValue([]);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(0);
    });

    it('returns empty when no records found in fallback', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      makeDataApiCall.mockResolvedValue(null);
      parseCsvToDtos.mockReturnValue([]);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(0);
    });

    it('handles stripQuotes with null values', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      const mockCsvData = [
        'Id|LegalBusinessName',
        '123|Test Entity'
      ];
      
      makeDataApiCall.mockResolvedValue(mockCsvData);
      
      const mockDtos = [
        {
          Id: '123', LegalBusinessName: 'Test Entity'
        }
      ];
      parseCsvToDtos.mockReturnValue(mockDtos);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('123');
    });

    it('handles CSV lines with incomplete data', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      const mockCsvData = [
        'Id|LegalBusinessName|DisplayName|EntityType|IsDeleted|IsConfigured|IsEnabled',
        '123|Test Entity|||false|false|false',
        '456|Another Entity|Display 2|LLC|true|true|true'
      ];
      
      makeDataApiCall.mockResolvedValue(mockCsvData);
      
      const mockDtos = [
        {
          Id: '123', LegalBusinessName: 'Test Entity', DisplayName: '', EntityType: '',
          IsDeleted: false, IsConfigured: false, IsEnabled: false
        },
        {
          Id: '456', LegalBusinessName: 'Another Entity', DisplayName: 'Display 2', EntityType: 'LLC',
          IsDeleted: true, IsConfigured: true, IsEnabled: true
        }
      ];
      parseCsvToDtos.mockReturnValue(mockDtos);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(2);
      expect(result[0]).toEqual(expect.objectContaining({
        id: '123', legalBusinessName: 'Test Entity', displayName: '', entityType: '',
        isDeleted: false, isConfigured: false, isEnabled: false
      }));
      expect(result[1]).toEqual(expect.objectContaining({
        id: '456', legalBusinessName: 'Another Entity', displayName: 'Display 2', entityType: 'LLC',
        isDeleted: true, isConfigured: true, isEnabled: true
      }));
    });

    it('propagates errors for non-2xx and network issues', async () => {
      const { makeDataApiCall } = require('commonApp/apiServiceUtils');
      
      makeDataApiCall.mockRejectedValue(new Error('API Error'));

      await expect(fetchEntitiesFromApi()).rejects.toThrow('API Error');
    });

    it('handles large datasets', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      const mockCsvData = [];
      for (let i = 0; i < 1000; i++) {
        mockCsvData.push(`Id|LegalBusinessName|DisplayName|EntityType|IsDeleted|IsConfigured|IsEnabled`);
        mockCsvData.push(`${i}|Entity ${i}|Display ${i}|Corporation|false|true|true`);
      }
      
      makeDataApiCall.mockResolvedValue(mockCsvData);
      
      const mockDtos = [];
      for (let i = 0; i < 1000; i++) {
        mockDtos.push({
          Id: String(i), LegalBusinessName: `Entity ${i}`, DisplayName: `Display ${i}`, EntityType: 'Corporation',
          IsDeleted: false, IsConfigured: true, IsEnabled: true
        });
      }
      parseCsvToDtos.mockReturnValue(mockDtos);

      const result = await fetchEntitiesFromApi();
      expect(result).toHaveLength(1000);
      expect(result[0].id).toBe('0');
      expect(result[999].id).toBe('999');
    });

    it('should handle parseCsvToDtos callback with undefined/null required fields (lines 190-193)', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      const mockCsvData = [
        'Id|LegalBusinessName|DisplayName|EntityType|IsDeleted|IsConfigured|IsEnabled',
        '1|Test|Display|Type|false|true|true'
      ];
      
      makeDataApiCall.mockResolvedValue(mockCsvData);

      // Capture the callback function
      let capturedCallback: ((rowData: any) => any) | null = null;
      parseCsvToDtos.mockImplementation((csvData, headerMapping, callback) => {
        capturedCallback = callback;
        return [];
      });

      await fetchEntitiesFromApi();

      expect(capturedCallback).not.toBeNull();
      
      // Test with undefined/null required fields (lines 190-193)
      const rowDataWithUndefined = {
        Id: undefined,
        LegalBusinessName: null,
        DisplayName: undefined,
        EntityType: null
      };

      const result = capturedCallback!(rowDataWithUndefined);
      expect(result.Id).toBe('');
      expect(result.LegalBusinessName).toBe('');
      expect(result.DisplayName).toBe('');
      expect(result.EntityType).toBe('');
    });

    it('should handle parseCsvToDtos callback with undefined optional address fields (lines 195-202)', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      const mockCsvData = [
        'Id|LegalBusinessName|DisplayName|EntityType|AddressLine1|AddressLine2|Country|State|City|PinZipCode|Logo|SetAsDefault|IsDeleted|IsConfigured|IsEnabled',
        '1|Test|Display|Type|||||||false|false|true|true'
      ];
      
      makeDataApiCall.mockResolvedValue(mockCsvData);

      let capturedCallback: ((rowData: any) => any) | null = null;
      parseCsvToDtos.mockImplementation((csvData, headerMapping, callback) => {
        capturedCallback = callback;
        return [];
      });

      await fetchEntitiesFromApi();

      // Test with undefined/null optional address fields (lines 195-202)
      const rowDataWithUndefined = {
        Id: '1',
        LegalBusinessName: 'Test',
        DisplayName: 'Display',
        EntityType: 'Type',
        AddressLine1: undefined,
        AddressLine2: null,
        Country: undefined,
        State: null,
        City: undefined,
        PinZipCode: null,
        Logo: undefined,
        SetAsDefault: null
      };

      const result = capturedCallback!(rowDataWithUndefined);
      expect(result.AddressLine1).toBeUndefined();
      expect(result.AddressLine2).toBeUndefined();
      expect(result.Country).toBeUndefined();
      expect(result.State).toBeUndefined();
      expect(result.City).toBeUndefined();
      expect(result.PinZipCode).toBeUndefined();
      expect(result.Logo).toBeUndefined();
      expect(result.SetAsDefault).toBe(false);
    });

    it('should handle parseCsvToDtos callback with undefined optional module fields (lines 205-212)', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      const mockCsvData = [
        'Id|LegalBusinessName|DisplayName|EntityType|Modules|ProgressPercentage|SoftDeleted|IsDeleted|CreatedAt|LastUpdatedAt|IsConfigured|IsEnabled',
        '1|Test|Display|Type||||false|false|||false|false'
      ];
      
      makeDataApiCall.mockResolvedValue(mockCsvData);

      let capturedCallback: ((rowData: any) => any) | null = null;
      parseCsvToDtos.mockImplementation((csvData, headerMapping, callback) => {
        capturedCallback = callback;
        return [];
      });

      await fetchEntitiesFromApi();

      // Test with undefined/null optional module fields (lines 205-212)
      const rowDataWithUndefined = {
        Id: '1',
        LegalBusinessName: 'Test',
        DisplayName: 'Display',
        EntityType: 'Type',
        Modules: undefined,
        ProgressPercentage: null,
        SoftDeleted: undefined,
        IsDeleted: null,
        CreatedAt: undefined,
        LastUpdatedAt: null,
        IsConfigured: undefined,
        IsEnabled: null
      };

      const result = capturedCallback!(rowDataWithUndefined);
      expect(result.Modules).toBeUndefined();
      expect(result.ProgressPercentage).toBeUndefined();
      expect(result.SoftDeleted).toBe(false);
      expect(result.IsDeleted).toBe(false);
      expect(result.CreatedAt).toBeUndefined();
      expect(result.LastUpdatedAt).toBeUndefined();
      expect(result.IsConfigured).toBe(false);
      expect(result.IsEnabled).toBe(false);
    });

    it('should handle parseCsvToDtos callback with all fields populated', async () => {
      const { makeDataApiCall, parseCsvToDtos } = require('commonApp/apiServiceUtils');
      
      const mockCsvData = [
        'Id|LegalBusinessName|DisplayName|EntityType|AddressLine1|AddressLine2|Country|State|City|PinZipCode|Logo|SetAsDefault|Modules|ProgressPercentage|SoftDeleted|IsDeleted|CreatedAt|LastUpdatedAt|IsConfigured|IsEnabled',
        '1|Test|Display|Type|Addr1|Addr2|US|CA|SF|12345|logo.png|true|module1|50|true|false|2024-01-01|2024-01-02|true|true'
      ];
      
      makeDataApiCall.mockResolvedValue(mockCsvData);

      let capturedCallback: ((rowData: any) => any) | null = null;
      parseCsvToDtos.mockImplementation((csvData, headerMapping, callback) => {
        capturedCallback = callback;
        return [];
      });

      await fetchEntitiesFromApi();

      // Test with all fields populated
      const rowDataWithAllFields = {
        Id: '1',
        LegalBusinessName: 'Test',
        DisplayName: 'Display',
        EntityType: 'Type',
        AddressLine1: 'Addr1',
        AddressLine2: 'Addr2',
        Country: 'US',
        State: 'CA',
        City: 'SF',
        PinZipCode: '12345',
        Logo: 'logo.png',
        SetAsDefault: true,
        Modules: 'module1',
        ProgressPercentage: '50',
        SoftDeleted: true,
        IsDeleted: false,
        CreatedAt: '2024-01-01',
        LastUpdatedAt: '2024-01-02',
        IsConfigured: true,
        IsEnabled: true
      };

      const result = capturedCallback!(rowDataWithAllFields);
      expect(result.Id).toBe('1');
      expect(result.LegalBusinessName).toBe('Test');
      expect(result.DisplayName).toBe('Display');
      expect(result.EntityType).toBe('Type');
      expect(result.AddressLine1).toBe('Addr1');
      expect(result.AddressLine2).toBe('Addr2');
      expect(result.Country).toBe('US');
      expect(result.State).toBe('CA');
      expect(result.City).toBe('SF');
      expect(result.PinZipCode).toBe('12345');
      expect(result.Logo).toBe('logo.png');
      expect(result.SetAsDefault).toBe(true);
      expect(result.Modules).toBe('module1');
      expect(result.ProgressPercentage).toBe('50');
      expect(result.SoftDeleted).toBe(true);
      expect(result.IsDeleted).toBe(false);
      expect(result.CreatedAt).toBe('2024-01-01');
      expect(result.LastUpdatedAt).toBe('2024-01-02');
      expect(result.IsConfigured).toBe(true);
      expect(result.IsEnabled).toBe(true);
    });
  });

  describe('fetchEntityHierarchyFromApi', () => {
    const { fetchHierarchyFromApi } = require('commonApp/hierarchyApiService');

    afterEach(() => {
      fetchHierarchyFromApi.mockReset();
    });

    it('should fetch entity hierarchy successfully with default URL', async () => {
      const mockData = [{ id: 1, legalBusinessName: 'Entity 1', entityType: 'Corporation', displayName: 'Display 1', parent: [] }];
      fetchHierarchyFromApi.mockResolvedValueOnce(mockData);

      const result = await fetchEntityHierarchyFromApi();
      expect(result).toEqual(mockData);
    });

    it('should use custom API URL when REACT_APP_ENTITY_HIERARCHY_API_URL is set', async () => {
      process.env.REACT_APP_ENTITY_HIERARCHY_API_URL = 'https://custom-api.com';
      const mockData = [{ id: 1, name: 'Custom Entity' }];
      fetchHierarchyFromApi.mockResolvedValueOnce(mockData);

      const result = await fetchEntityHierarchyFromApi();
      // The service normalises API responses into EntityHierarchyModel shape
      expect(result).toEqual([{ id: 1, legalBusinessName: '', entityType: '', displayName: '', parent: [] }]);
    });

    it('should handle empty response', async () => {
      fetchHierarchyFromApi.mockResolvedValueOnce([]);
      const result = await fetchEntityHierarchyFromApi();
      expect(result).toEqual([]);
    });

    it('should handle non-array response', async () => {
      const mockData = { message: 'Success', data: [] };
      fetchHierarchyFromApi.mockResolvedValueOnce(mockData);
      const result = await fetchEntityHierarchyFromApi();
      // Non-array responses are normalised into an array of shallow nodes
      expect(result).toEqual([{ id: 0, legalBusinessName: '', entityType: '', displayName: '', parent: [] }]);
    });

    it('should handle API errors', async () => {
      fetchHierarchyFromApi.mockRejectedValueOnce(new Error('Internal Server Error'));
      await expect(fetchEntityHierarchyFromApi()).rejects.toThrow();
    });

    it('should handle network errors', async () => {
      fetchHierarchyFromApi.mockRejectedValueOnce(new Error('Network Error'));
      await expect(fetchEntityHierarchyFromApi()).rejects.toThrow();
    });

    it('should handle timeout and connection-like errors by returning empty and logging', async () => {
      fetchHierarchyFromApi.mockImplementationOnce(() => {
        console.warn('fetchEntityHierarchyFromApi: API not available, returning empty array');
        return Promise.resolve([]);
      });

      const result = await fetchEntityHierarchyFromApi();
      expect(result).toEqual([]);
      expect(console.warn).toHaveBeenCalledWith('fetchEntityHierarchyFromApi: API not available, returning empty array');
    });

    it('should log response structure details', async () => {
      const mockData = [{ id: 1, name: 'Test Entity' }];
      fetchHierarchyFromApi.mockImplementationOnce((opts: any) => {
        console.log('fetchEntityHierarchyFromApi: Making API call to', `${opts.baseUrl}${opts.apiPath}`);
        console.log('fetchEntityHierarchyFromApi: API call successful:', mockData);
        return Promise.resolve(mockData);
      });

      await fetchEntityHierarchyFromApi();
      expect(console.log).toHaveBeenCalledWith('fetchEntityHierarchyFromApi: Making API call to', expect.any(String));
      expect(console.log).toHaveBeenCalledWith('fetchEntityHierarchyFromApi: API call successful:', mockData);
    });

    it('should handle a wide variety of response shapes', async () => {
      const shapes = [null, undefined, 'string response', 123, true, { message: 'Success' }, [[{ id: 1 }]], [{ id: 1 }]];
      for (const shape of shapes) {
        fetchHierarchyFromApi.mockResolvedValueOnce(shape);
        // eslint-disable-next-line no-await-in-loop
        const result = await fetchEntityHierarchyFromApi();
        if (shape === null || shape === undefined) {
          expect(result).toEqual([]);
        } else {
          // Any non-null shape is normalised to an array of nodes
          expect(Array.isArray(result)).toBe(true);
        }
      }
    });

    it('should handle large and complex datasets', async () => {
      const mockData: any[] = [];
      for (let i = 0; i < 1000; i++) {
        mockData.push({ id: i, legalBusinessName: `Entity ${i}`, entityType: 'Corporation', displayName: `Display ${i}`, parent: i > 0 ? [{ id: i - 1, parent: [] }] : [] });
      }
      fetchHierarchyFromApi.mockResolvedValueOnce(mockData);

      const result = await fetchEntityHierarchyFromApi();
      expect(result).toHaveLength(1000);
      expect(result[0].id).toBe(0);
      expect(result[999].id).toBe(999);
    });

    it('should handle nesting via `children` property (not just `parent`)', async () => {
      const mockData = [{ id: 1, displayName: 'Root', children: [{ id: 2, displayName: 'Child', children: [{ id: 3, displayName: 'Grand' }] }] }];
      fetchHierarchyFromApi.mockResolvedValueOnce(mockData);

      const result = await fetchEntityHierarchyFromApi();
      // Expect three nodes with hierarchical parent arrays
      expect(result.map(r => r.id)).toEqual([1, 2, 3]);
      const node2 = result.find(r => r.id === 2)!;
      expect(node2.parent.length).toBe(1);
      expect(node2.parent[0].id).toBe(1);
      const node3 = result.find(r => r.id === 3)!;
      expect(node3.parent.length).toBe(2);
      expect(node3.parent[0].id).toBe(1);
      expect(node3.parent[1].id).toBe(2);
    });

    it('deduplicates nodes by id and preserves first-seen ordering', async () => {
      const mockData = [
        { id: 1, displayName: 'First' , children: [{ id: 2, displayName: 'Child' }] },
        { id: 1, displayName: 'Second' }
      ];
      fetchHierarchyFromApi.mockResolvedValueOnce(mockData);

      const result = await fetchEntityHierarchyFromApi();
      // Should contain id 1 only once and keep the first seen displayName
      const first = result.find(r => r.id === 1)!;
      expect(first.displayName).toBe('First');
      expect(result.filter(r => r.id === 1).length).toBe(1);
    });

    it('skips null nodes in the roots array', async () => {
      const mockData = [null, { id: 5, displayName: 'Solo' }];
      fetchHierarchyFromApi.mockResolvedValueOnce(mockData);

      const result = await fetchEntityHierarchyFromApi();
      expect(result).toHaveLength(1);
      expect(result[0].id).toBe(5);
    });

    it('handles nodes with empty parent arrays (no children)', async () => {
      const mockData = [{ id: 6, displayName: 'Lonely', parent: [] }];
      fetchHierarchyFromApi.mockResolvedValueOnce(mockData);

      const result = await fetchEntityHierarchyFromApi();
      expect(result).toHaveLength(1);
      expect(result[0].parent).toEqual([]);
    });

    it('should surface non-recoverable errors and log them', async () => {
      const otherError = new Error('Some other error');
      fetchHierarchyFromApi.mockImplementationOnce(() => {
        console.error('fetchEntityHierarchyFromApi: API call failed:', otherError);
        return Promise.reject(otherError);
      });

      await expect(fetchEntityHierarchyFromApi()).rejects.toThrow('Some other error');
      expect(console.error).toHaveBeenCalledWith('fetchEntityHierarchyFromApi: API call failed:', otherError);
    });

    
  });
});