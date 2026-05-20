import axios from 'axios';
import type { ModuleDto, ModuleModel } from '../../src/services/moduleService';
const { fetchModulesFromApi, saveModuleConfiguration, updateModulesConfiguration } = require('../../src/services/moduleService');

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

jest.mock('commonApp/apiServiceUtils', () => ({
  makeDataApiCall: jest.fn(),
  parseCsvToDtos: jest.fn((csv: string[], headerMapping: any, transform: any) => {
    if (!Array.isArray(csv) || csv.length < 2) return [];
    const headers = csv[0].split('|').map((h) => h.trim());
    return csv.slice(1).map((row) => {
      const cols = row.split('|');
      const rowObj: any = {};
      headers.forEach((h, i) => (rowObj[h] = cols[i]));
      return transform(rowObj);
    });
  }),
  createSqlQueryConfig: jest.fn(),
  createApiPayload: jest.fn()
}));

const apiUtils = require('commonApp/apiServiceUtils');

// Ensure default API URL for tests
process.env.REACT_APP_DATA_API_URL = process.env.REACT_APP_DATA_API_URL ?? 'https://localhost:3000';

beforeEach(() => {
  jest.clearAllMocks();
  mockedAxios.post.mockClear();
});

afterEach(() => {
  jest.resetAllMocks();
});

describe('fetchModulesFromApi Function', () => {
  it('fetches and parses CSV rows into ModuleModel array', async () => {
      const csv = [
        'Id|Module|ModuleDescription|ToggleSwitch',
        '1|Budgeting|This module enables planning financial goals|true',
        '2|Inventory Planning|This module enables planning future inventory|false'
      ];

      apiUtils.makeDataApiCall.mockResolvedValueOnce(csv);

      const result = await fetchModulesFromApi();

      expect(apiUtils.makeDataApiCall).toHaveBeenCalled();
      expect(result).toHaveLength(2);
      expect(result[0].id).toBe('1');
      expect(result[0].name).toBe('Budgeting');
      expect(result[0].isEnabled).toBe(true);
      expect(result[1].id).toBe('2');
      expect(result[1].name).toBe('Inventory Planning');
      expect(result[1].isEnabled).toBe(false);
    });

    it('returns empty array when makeDataApiCall throws', async () => {
      const error = new Error('API Error');
      apiUtils.makeDataApiCall.mockRejectedValueOnce(error);

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      const result = await fetchModulesFromApi();

      expect(result).toEqual([]);
      expect(consoleSpy).toHaveBeenCalledWith('fetchModulesFromApi: API call failed:', error);

      consoleSpy.mockRestore();
    });

    it('handles single-quote wrapped fields via sanitizers', async () => {
      const csv = [
        'Id|Module|ModuleDescription|ToggleSwitch',
        "1|'Budgeting'|'This module enables planning financial goals'|true"
      ];

      apiUtils.makeDataApiCall.mockResolvedValueOnce(csv);

      const result = await fetchModulesFromApi();

      expect(result).toHaveLength(1);
      expect(result[0].name).toBe('Budgeting');
    });
  });

  it('parses CSV using parseCsvToDtos and mapDtoToModel', async () => {
    const mockCsvData = [
      'ModuleId|ModuleName|ModuleDescription|ToggleSwitch',
      '1|Module1|Desc1|true',
      '2|Module2|Desc2|false',
      '3|Module3|Desc3|true',
      '4|Module4|Desc4|false'
    ];

    // Use real parseCsvToDtos implementation so callback and mapDtoToModel execute
    apiUtils.makeDataApiCall.mockResolvedValueOnce(mockCsvData);

    const result = await fetchModulesFromApi();

    // Verify mapping from DTO to model
    expect(result).toHaveLength(4);
    expect(result[0].id).toBe('1');
    expect(result[0].name).toBe('Module1');
    expect(result[0].isEnabled).toBe(true);
    expect(result[1].id).toBe('2');
    expect(result[1].name).toBe('Module2');
    expect(result[1].isEnabled).toBe(false);
    expect(result[2].id).toBe('3');
    expect(result[2].name).toBe('Module3');
    expect(result[2].isEnabled).toBe(true);
    expect(result[3].id).toBe('4');
    expect(result[3].name).toBe('Module4');
    expect(result[3].isEnabled).toBe(false);

    result.forEach((model) => {
      expect(model).toHaveProperty('id');
      expect(model).toHaveProperty('name');
      expect(model).toHaveProperty('description');
      expect(model).toHaveProperty('isEnabled');
      expect(model).toHaveProperty('isConfigured');
      expect(model.isConfigured).toBe(false);
      expect(model.entityId).toBeUndefined();
    });
  });

  describe('saveModuleConfiguration Function', () => {
    it('should execute saveModuleConfiguration body creation and console.log - lines 91-100, 102-108', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Module configuration saved'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      // Lines 91-100: Body creation
      // Line 91: try {
      // Line 92: const headers = 'id,name,description,isEnabled,isConfigured,entityId,createdAt,updatedAt';
      // Line 93: const row = `${moduleId},Module ${moduleId},Module description,${isEnabled},true,${entityId ?? ''},${new Date().toISOString()},${new Date().toISOString()}`;
      // Line 95: const body = {
      // Line 96: tableName: 'modules',
      // Line 97: csvData: [headers, row],
      // Line 98: hasHeaders: true,
      // Line 99: uniqueColumn: 'id',
      // Line 100: };
      // Lines 102-108: console.log execution
      // Line 102: console.log('saveModuleConfiguration: Saving module payload:', {
      // Line 103: moduleId,
      // Line 104: isEnabled,
      // Line 105: entityId,
      // Line 106: headers,
      // Line 107: row
      // Line 108: });
      const result = await saveModuleConfiguration('1', true, 'entity-123');
      
      expect(consoleSpy).toHaveBeenCalledWith(
        'saveModuleConfiguration: Saving module payload:',
        expect.objectContaining({
          moduleId: '1',
          isEnabled: true,
          entityId: 'entity-123',
          headers: '_ops|id|toggle_switch',
          row: expect.stringContaining('u|1|true')
        })
      );

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://localhost:3000/api/v1/data/Data/SaveData',
        expect.objectContaining({
          tableName: 'module_permissions',
          csvData: expect.arrayContaining([
            '_ops|id|toggle_switch',
            expect.stringContaining('u|1|true')
          ]),
          hasHeaders: true,
          uniqueColumn: 'id'
        })
      );

      expect(result).toEqual(mockResponse.data);
      consoleSpy.mockRestore();
    });

    it('should save module configuration successfully', async () => {
      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Module configuration saved'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await saveModuleConfiguration('1', true, 'entity-123');

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://localhost:3000/api/v1/data/Data/SaveData',
        {
          tableName: 'module_permissions',
          csvData: [
            '_ops|id|toggle_switch',
            'u|1|true'
          ],
          hasHeaders: true,
          uniqueColumn: 'id'
        }
      );

      expect(result).toEqual(mockResponse.data);
    });

    it('should save module configuration without entityId', async () => {
      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Module configuration saved'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await saveModuleConfiguration('1', false);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://localhost:3000/api/v1/data/Data/SaveData',
        {
          tableName: 'module_permissions',
          csvData: [
            '_ops|id|toggle_switch',
            'u|1|false'
          ],
          hasHeaders: true,
          uniqueColumn: 'id'
        }
      );

      expect(result).toEqual(mockResponse.data);
    });

    it('should handle API error response (lines 113,116-117)', async () => {
      const mockResponse = {
        data: {
          status: 'Error',
          message: 'Failed to save module configuration'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      await expect(saveModuleConfiguration('1', true, 'entity-123'))
        .rejects.toThrow('Failed to save module configuration');
      
      // Verify responseData was extracted (line 113)
      expect(mockedAxios.post).toHaveBeenCalled();
    });

    it('should execute responseData assignment and return - lines 113, 120', async () => {
      // Lines 113, 120: responseData assignment and return
      // Line 113: const responseData = response.data;
      // Line 120: return responseData;
      
      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Module configuration saved',
          id: '123'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await saveModuleConfiguration('1', true, 'entity-123');
      
      // Line 113: const responseData = response.data; - MUST execute
      // Line 120: return responseData; - MUST execute
      expect(result).toEqual(mockResponse.data);
      expect(result.status).toBe('Success');
      expect(result.message).toBe('Module configuration saved');
      expect(result.id).toBe('123');
    });

    it('should return responseData on success (line 120)', async () => {
      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Module configuration saved',
          data: { id: '1' }
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await saveModuleConfiguration('1', true, 'entity-123');
      
      expect(result).toEqual(mockResponse.data);
    });

    it('should execute error status check and throw - lines 116-117', async () => {
      // Lines 116-117: Error status check and throw
      // Line 116: if (responseData.status === 'Error') {
      // Line 117: throw new Error(responseData.message || 'Failed to save module configuration');
      
      const mockResponseWithMessage = {
        data: {
          status: 'Error',
          message: 'Custom error message'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponseWithMessage);

      // Line 113: const responseData = response.data; executes
      // Line 116: if (responseData.status === 'Error') - MUST be true
      // Line 117: throw new Error(responseData.message || ...) - MUST execute with message
      await expect(saveModuleConfiguration('1', true, 'entity-123'))
        .rejects.toThrow('Custom error message');
      
      expect(mockedAxios.post).toHaveBeenCalled();
      
      // Test line 117 with no message (uses fallback)
      const mockResponseNoMessage = {
        data: {
          status: 'Error'
          // No message property - should use fallback
        }
      };
      mockedAxios.post.mockResolvedValueOnce(mockResponseNoMessage);
      
      // Line 117: throw new Error(responseData.message || 'Failed to save module configuration');
      // Since message is undefined, should use fallback
      await expect(saveModuleConfiguration('1', true, 'entity-123'))
        .rejects.toThrow('Failed to save module configuration');
    });

    it('should execute error status check - lines 117-118', async () => {
      // Test line 117: if (responseData.status === 'Error')
      // Test line 118: throw new Error(responseData.message || 'Failed to save module configuration');
      
      const mockResponseWithMessage = {
        data: {
          status: 'Error',
          message: 'Custom error message'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponseWithMessage);

      // Line 114: const responseData = response.data; executes
      // Line 117: if (responseData.status === 'Error') - MUST be true
      // Line 118: throw new Error(responseData.message || ...) - MUST execute with message
      await expect(saveModuleConfiguration('1', true, 'entity-123'))
        .rejects.toThrow('Custom error message');
      
      expect(mockedAxios.post).toHaveBeenCalled();
      
      // Test line 118 with no message (uses fallback)
      const mockResponseNoMessage = {
        data: {
          status: 'Error'
          // No message property - should use fallback
        }
      };
      mockedAxios.post.mockResolvedValueOnce(mockResponseNoMessage);
      
      // Line 118: throw new Error(responseData.message || 'Failed to save module configuration');
      // Since message is undefined, should use fallback
      await expect(saveModuleConfiguration('1', true, 'entity-123'))
        .rejects.toThrow('Failed to save module configuration');
    });

    it('should handle error response without message (lines 117-118)', async () => {
      const mockResponse = {
        data: {
          status: 'Error'
          // No message property
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      await expect(saveModuleConfiguration('1', true, 'entity-123'))
        .rejects.toThrow('Failed to save module configuration');
    });

    it('should execute catch block in saveModuleConfiguration - lines 121-123', async () => {
      const error = new Error('Network Error');
      mockedAxios.post.mockRejectedValueOnce(error);

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      // Lines 121-123: catch block execution
      // Line 121: } catch (error: any) {
      // Line 122: console.error('saveModuleConfiguration: API call failed:', error);
      // Line 123: throw error;
      await expect(saveModuleConfiguration('1', true, 'entity-123'))
        .rejects.toThrow('Network Error');

      expect(consoleSpy).toHaveBeenCalledWith('saveModuleConfiguration: API call failed:', error);

      consoleSpy.mockRestore();
    });

    it('should handle network error', async () => {
      const error = new Error('Network Error');
      mockedAxios.post.mockRejectedValueOnce(error);

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(saveModuleConfiguration('1', true, 'entity-123'))
        .rejects.toThrow('Network Error');

      expect(consoleSpy).toHaveBeenCalledWith('saveModuleConfiguration: API call failed:', error);

      consoleSpy.mockRestore();
    });

    it('should handle missing environment variable', async () => {
      delete process.env.REACT_APP_DATA_API_URL;

      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Module configuration saved'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      await saveModuleConfiguration('1', true, 'entity-123');

      expect(mockedAxios.post).toHaveBeenCalledWith(
        '/api/v1/data/Data/SaveData',
        expect.any(Object)
      );
    });

    it('should handle saveModuleConfiguration with undefined entityId - line 93', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Module configuration saved'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      // Line 93: const row = `${moduleId},Module ${moduleId},Module description,${isEnabled},true,${entityId ?? ''},...`;
      // Test with undefined entityId to ensure ?? '' fallback executes
      const result = await saveModuleConfiguration('1', true, undefined);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://localhost:3000/api/v1/data/Data/SaveData',
        expect.objectContaining({
          csvData: expect.arrayContaining([
            expect.stringContaining('u|1|true')
          ])
        })
      );

      expect(result).toEqual(mockResponse.data);
      consoleSpy.mockRestore();
    });

    it('should handle different module configurations', async () => {
      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Module configuration saved'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await saveModuleConfiguration('test-module-123', false, 'test-entity-456');

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://localhost:3000/api/v1/data/Data/SaveData',
        {
          tableName: 'module_permissions',
          csvData: [
            '_ops|id|toggle_switch',
            'u|test-module-123|false'
          ],
          hasHeaders: true,
          uniqueColumn: 'id'
        }
      );

      expect(result).toEqual(mockResponse.data);
    });

    it('should handle special characters in module ID', async () => {
      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Module configuration saved'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await saveModuleConfiguration('module-123_test', true, 'entity-456');

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://localhost:3000/api/v1/data/Data/SaveData',
        {
          tableName: 'module_permissions',
          csvData: [
            '_ops|id|toggle_switch',
            'u|module-123_test|true'
          ],
          hasHeaders: true,
          uniqueColumn: 'id'
        }
      );

      expect(result).toEqual(mockResponse.data);
    });

    it('should handle empty entityId parameter', async () => {
      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Module configuration saved'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await saveModuleConfiguration('1', true, '');

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://localhost:3000/api/v1/data/Data/SaveData',
        {
          tableName: 'module_permissions',
          csvData: [
            '_ops|id|toggle_switch',
            'u|1|true'
          ],
          hasHeaders: true,
          uniqueColumn: 'id'
        }
      );

      expect(result).toEqual(mockResponse.data);
    });

    it('should handle API response with different status', async () => {
      const mockResponse = {
        data: {
          status: 'Warning',
          message: 'Module configuration saved with warnings'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await saveModuleConfiguration('1', true, 'entity-123');

      expect(result).toEqual(mockResponse.data);
    });

    it('should handle timeout errors', async () => {
      const timeoutError = new Error('timeout of 5000ms exceeded');
      timeoutError.name = 'TimeoutError';
      mockedAxios.post.mockRejectedValueOnce(timeoutError);

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(saveModuleConfiguration('1', true, 'entity-123'))
        .rejects.toThrow('timeout of 5000ms exceeded');

      expect(consoleSpy).toHaveBeenCalledWith('saveModuleConfiguration: API call failed:', timeoutError);

      consoleSpy.mockRestore();
    });

    it('should handle 404 errors', async () => {
      const notFoundError = new Error('Request failed with status code 404');
      notFoundError.name = 'AxiosError';
      mockedAxios.post.mockRejectedValueOnce(notFoundError);

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(saveModuleConfiguration('1', true, 'entity-123'))
        .rejects.toThrow('Request failed with status code 404');

      expect(consoleSpy).toHaveBeenCalledWith('saveModuleConfiguration: API call failed:', notFoundError);

      consoleSpy.mockRestore();
    });
  });

  describe('updateModulesConfiguration Function', () => {
    const mockModules: ModuleModel[] = [
      {
        id: '1',
        name: 'Budgeting',
        description: 'This module enables planning financial goals',
        isEnabled: true,
        isConfigured: true,
        entityId: 'entity-123'
      },
      {
        id: '2',
        name: 'Inventory Planning',
        description: 'This module enables planning future inventory',
        isEnabled: false,
        isConfigured: false,
        entityId: 'entity-123'
      }
    ];

    it('should execute updateModulesConfiguration body creation and console.log - lines 129-140, 142-147', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Modules configuration updated'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      // Lines 129-140: Body creation
      // Line 129: try {
      // Line 130: const headers = 'id,name,description,isEnabled,isConfigured,entityId,createdAt,updatedAt';
      // Line 131: const rows = modules.map(module => 
      // Line 132: `${module.id},${module.name},${module.description},${module.isEnabled},${module.isConfigured},${entityId ?? ''},${new Date().toISOString()},${new Date().toISOString()}`
      // Line 133: );
      // Line 135: const body = {
      // Line 136: tableName: 'modules',
      // Line 137: csvData: [headers, ...rows],
      // Line 138: hasHeaders: true,
      // Line 139: uniqueColumn: 'id',
      // Line 140: };
      // Lines 142-147: console.log execution
      // Line 142: console.log('updateModulesConfiguration: Updating modules payload:', {
      // Line 143: moduleCount: modules.length,
      // Line 144: entityId,
      // Line 145: headers,
      // Line 146: rows
      // Line 147: });
      const result = await updateModulesConfiguration(mockModules, 'entity-123');

      expect(consoleSpy).toHaveBeenCalledWith(
        'updateModulesConfiguration: Updating modules payload:',
        expect.objectContaining({
          moduleCount: 2,
          entityId: 'entity-123',
          headers: '_ops|id|toggle_switch',
          rows: expect.arrayContaining([
            expect.stringContaining('u|1|true'),
            expect.stringContaining('u|2|false')
          ])
        })
      );

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://localhost:3000/api/v1/data/Data/SaveData',
        expect.objectContaining({
          tableName: 'module_permissions',
          csvData: expect.arrayContaining([
            '_ops|id|toggle_switch',
            expect.stringContaining('u|1|true'),
            expect.stringContaining('u|2|false')
          ]),
          hasHeaders: true,
          uniqueColumn: 'id'
        })
      );

      expect(result).toEqual(mockResponse.data);
      consoleSpy.mockRestore();
    });

    it('should update multiple modules successfully', async () => {
      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Modules configuration updated'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await updateModulesConfiguration(mockModules, 'entity-123');

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://localhost:3000/api/v1/data/Data/SaveData',
        {
          tableName: 'module_permissions',
          csvData: [
            '_ops|id|toggle_switch',
            'u|1|true',
            'u|2|false'
          ],
          hasHeaders: true,
          uniqueColumn: 'id'
        }
      );

      expect(result).toEqual(mockResponse.data);
    });

    it('should update modules without entityId', async () => {
      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Modules configuration updated'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await updateModulesConfiguration(mockModules);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://localhost:3000/api/v1/data/Data/SaveData',
        {
          tableName: 'module_permissions',
          csvData: [
            '_ops|id|toggle_switch',
            'u|1|true',
            'u|2|false'
          ],
          hasHeaders: true,
          uniqueColumn: 'id'
        }
      );

      expect(result).toEqual(mockResponse.data);
    });

    it('should handle updateModulesConfiguration with undefined entityId - line 132', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Modules configuration updated'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      // Line 132: `${module.id},${module.name},${module.description},${module.isEnabled},${module.isConfigured},${entityId ?? ''},...`
      // Test with undefined entityId to ensure ?? '' fallback executes
      const result = await updateModulesConfiguration(mockModules, undefined);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://localhost:3000/api/v1/data/Data/SaveData',
        expect.objectContaining({
          csvData: expect.arrayContaining([
            expect.stringContaining('u|1|true')
          ])
        })
      );

      expect(result).toEqual(mockResponse.data);
      consoleSpy.mockRestore();
    });

    it('should handle empty modules array', async () => {
      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Modules configuration updated'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await updateModulesConfiguration([], 'entity-123');

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://localhost:3000/api/v1/data/Data/SaveData',
        {
          tableName: 'module_permissions',
          csvData: [
            '_ops|id|toggle_switch'
          ],
          hasHeaders: true,
          uniqueColumn: 'id'
        }
      );

      expect(result).toEqual(mockResponse.data);
    });

    it('should execute API error response check - lines 150,152,155,157', async () => {
      // Test line 155: if (responseData.status === 'Error')
      // Test line 157: throw new Error(responseData.message || 'Failed to update modules configuration');
      
      const mockResponseWithMessage = {
        data: {
          status: 'Error',
          message: 'Custom error message for update'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponseWithMessage);

      // Line 150: const SAVE_ENDPOINT = ... executes
      // Line 152: const responseData = response.data; executes
      // Line 155: if (responseData.status === 'Error') - MUST be true
      // Line 157: throw new Error(responseData.message || ...) - MUST execute with message
      await expect(updateModulesConfiguration(mockModules, 'entity-123'))
        .rejects.toThrow('Custom error message for update');
      
      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://localhost:3000/api/v1/data/Data/SaveData',
        expect.any(Object)
      );
      
      // Test line 157 with no message (uses fallback)
      const mockResponseNoMessage = {
        data: {
          status: 'Error'
          // No message property - should use fallback
        }
      };
      mockedAxios.post.mockResolvedValueOnce(mockResponseNoMessage);
      
      // Line 157: throw new Error(responseData.message || 'Failed to update modules configuration');
      // Since message is undefined, should use fallback
      await expect(updateModulesConfiguration(mockModules, 'entity-123'))
        .rejects.toThrow('Failed to update modules configuration');
    });

    it('should execute SAVE_ENDPOINT and responseData assignment - lines 150, 152', async () => {
      // Lines 150, 152: SAVE_ENDPOINT construction and responseData assignment
      // Line 150: const SAVE_ENDPOINT = `${process.env.REACT_APP_DATA_API_URL ?? ''}/api/v1/data/Data/SaveData`;
      // Line 152: const responseData = response.data;
      
      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Modules configuration updated',
          updatedCount: 2
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const mockModules: ModuleModel[] = [
        { id: '1', name: 'Module 1', description: 'Desc 1', isEnabled: true, isConfigured: true, entityId: 'entity-123' },
        { id: '2', name: 'Module 2', description: 'Desc 2', isEnabled: false, isConfigured: false, entityId: 'entity-123' }
      ];

      const result = await updateModulesConfiguration(mockModules, 'entity-123');
      
      // Line 150: const SAVE_ENDPOINT = ... - MUST execute
      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/v1/data/Data/SaveData'),
        expect.any(Object)
      );
      
      // Line 152: const responseData = response.data; - MUST execute
      expect(result).toEqual(mockResponse.data);
      expect(result.status).toBe('Success');
      expect(result.updatedCount).toBe(2);
    });

    it('should execute error status check and throw - lines 155-156', async () => {
      // Lines 155-156: Error status check and throw
      // Line 155: if (responseData.status === 'Error') {
      // Line 156: throw new Error(responseData.message || 'Failed to update modules configuration');
      
      const mockResponseWithMessage = {
        data: {
          status: 'Error',
          message: 'Custom update error message'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponseWithMessage);

      const mockModules: ModuleModel[] = [
        { id: '1', name: 'Module 1', description: 'Desc 1', isEnabled: true, isConfigured: true }
      ];

      // Line 152: const responseData = response.data; executes
      // Line 155: if (responseData.status === 'Error') - MUST be true
      // Line 156: throw new Error(responseData.message || ...) - MUST execute with message
      await expect(updateModulesConfiguration(mockModules, 'entity-123'))
        .rejects.toThrow('Custom update error message');
      
      // Test line 156 with no message (uses fallback)
      const mockResponseNoMessage = {
        data: {
          status: 'Error'
        }
      };
      mockedAxios.post.mockResolvedValueOnce(mockResponseNoMessage);
      
      // Line 156: throw new Error(responseData.message || 'Failed to update modules configuration');
      await expect(updateModulesConfiguration(mockModules, 'entity-123'))
        .rejects.toThrow('Failed to update modules configuration');
    });

    it('should return responseData on success (line 159)', async () => {
      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Modules configuration updated',
          data: { updated: 2 }
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await updateModulesConfiguration(mockModules, 'entity-123');
      
      expect(result).toEqual(mockResponse.data);
    });

    it('should use SAVE_ENDPOINT with environment variable (line 151)', async () => {
      const originalEnv = process.env.REACT_APP_DATA_API_URL;
      process.env.REACT_APP_DATA_API_URL = 'https://custom-api.com';
      
      jest.resetModules();
      const { updateModulesConfiguration } = require('../../src/services/moduleService');
      
      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Modules configuration updated'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      await updateModulesConfiguration(mockModules, 'entity-123');
      
      // Verify SAVE_ENDPOINT was constructed correctly (line 151)
      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://custom-api.com/api/v1/data/Data/SaveData',
        expect.any(Object)
      );
      
      // Restore
      process.env.REACT_APP_DATA_API_URL = originalEnv;
      jest.resetModules();
    });

    it('should handle error response without message in updateModulesConfiguration', async () => {
      const mockResponse = {
        data: {
          status: 'Error'
          // No message property
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      await expect(updateModulesConfiguration(mockModules, 'entity-123'))
        .rejects.toThrow('Failed to update modules configuration');
    });

    it('should execute catch block in updateModulesConfiguration - lines 160-162', async () => {
      const error = new Error('Network Error');
      mockedAxios.post.mockRejectedValueOnce(error);

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      // Lines 160-162: catch block execution
      // Line 160: } catch (error: any) {
      // Line 161: console.error('updateModulesConfiguration: API call failed:', error);
      // Line 162: throw error;
      await expect(updateModulesConfiguration(mockModules, 'entity-123'))
        .rejects.toThrow('Network Error');

      expect(consoleSpy).toHaveBeenCalledWith('updateModulesConfiguration: API call failed:', error);

      consoleSpy.mockRestore();
    });

    it('should handle network error', async () => {
      const error = new Error('Network Error');
      mockedAxios.post.mockRejectedValueOnce(error);

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(updateModulesConfiguration(mockModules, 'entity-123'))
        .rejects.toThrow('Network Error');

      expect(consoleSpy).toHaveBeenCalledWith('updateModulesConfiguration: API call failed:', error);

      consoleSpy.mockRestore();
    });

    it('should handle modules with special characters in names', async () => {
      const modulesWithSpecialChars: ModuleModel[] = [
        {
          id: '1',
          name: 'Module & Planning (v2.0)',
          description: 'This module enables planning with special chars',
          isEnabled: true,
          isConfigured: true,
          entityId: 'entity-123'
        },
        {
          id: '2',
          name: 'Module with quotes', // Quotes removed by sanitization
          description: 'This module has "quoted" description', // Inner quotes preserved
          isEnabled: false,
          isConfigured: false,
          entityId: 'entity-123'
        }
      ];

      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Modules configuration updated'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await updateModulesConfiguration(modulesWithSpecialChars, 'entity-123');

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://localhost:3000/api/v1/data/Data/SaveData',
        expect.objectContaining({
          tableName: 'module_permissions',
          csvData: expect.arrayContaining([
            '_ops|id|toggle_switch',
            expect.stringContaining('u|1|true'),
            expect.stringContaining('u|2|false')
          ]),
          hasHeaders: true,
          uniqueColumn: 'id'
        })
      );

      expect(result).toEqual(mockResponse.data);
    });

    it('should handle modules with very long descriptions', async () => {
      const longDescription = 'A'.repeat(1000);
      const modulesWithLongDesc: ModuleModel[] = [
        {
          id: '1',
          name: 'Test Module',
          description: longDescription,
          isEnabled: true,
          isConfigured: true,
          entityId: 'entity-123'
        }
      ];

      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Modules configuration updated'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await updateModulesConfiguration(modulesWithLongDesc, 'entity-123');

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://localhost:3000/api/v1/data/Data/SaveData',
        expect.objectContaining({
          tableName: 'module_permissions',
          csvData: expect.arrayContaining([
            '_ops|id|toggle_switch',
            expect.stringContaining('u|1|true')
          ]),
          hasHeaders: true,
          uniqueColumn: 'id'
        })
      );

      expect(result).toEqual(mockResponse.data);
    });

    it('should handle modules with undefined entityId', async () => {
      const modulesWithoutEntityId: ModuleModel[] = [
        {
          id: '1',
          name: 'Budgeting',
          description: 'This module enables planning financial goals',
          isEnabled: true,
          isConfigured: true
        }
      ];

      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Modules configuration updated'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await updateModulesConfiguration(modulesWithoutEntityId, undefined);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://localhost:3000/api/v1/data/Data/SaveData',
        expect.objectContaining({
          tableName: 'module_permissions',
          csvData: expect.arrayContaining([
            '_ops|id|toggle_switch',
            expect.stringContaining('u|1|true')
          ]),
          hasHeaders: true,
          uniqueColumn: 'id'
        })
      );

      expect(result).toEqual(mockResponse.data);
    });

    it('should handle large number of modules', async () => {
      const manyModules: ModuleModel[] = Array.from({ length: 100 }, (_, index) => ({
        id: `${index + 1}`,
        name: `Module ${index + 1}`,
        description: `Description for module ${index + 1}`,
        isEnabled: index % 2 === 0,
        isConfigured: index % 3 === 0,
        entityId: 'entity-123'
      }));

      const mockResponse = {
        data: {
          status: 'Success',
          message: 'Modules configuration updated'
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await updateModulesConfiguration(manyModules, 'entity-123');

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://localhost:3000/api/v1/data/Data/SaveData',
        expect.objectContaining({
          tableName: 'module_permissions',
          csvData: expect.arrayContaining([
            '_ops|id|toggle_switch',
            expect.stringContaining('u|1|true')
          ]),
          hasHeaders: true,
          uniqueColumn: 'id'
        })
      );

      expect(result).toEqual(mockResponse.data);
    });

    it('should handle API response with warnings', async () => {
      const mockResponse = {
        data: {
          status: 'Warning',
          message: 'Modules configuration updated with warnings',
          warnings: ['Some modules may not be properly configured']
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await updateModulesConfiguration(mockModules, 'entity-123');

      expect(result).toEqual(mockResponse.data);
    });

    it('should handle 500 server errors', async () => {
      const serverError = new Error('Request failed with status code 500');
      serverError.name = 'AxiosError';
      mockedAxios.post.mockRejectedValueOnce(serverError);

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(updateModulesConfiguration(mockModules, 'entity-123'))
        .rejects.toThrow('Request failed with status code 500');

      expect(consoleSpy).toHaveBeenCalledWith('updateModulesConfiguration: API call failed:', serverError);

      consoleSpy.mockRestore();
    });

    it('should handle connection refused errors', async () => {
      const connectionError = new Error('connect ECONNREFUSED 127.0.0.1:3000');
      connectionError.name = 'ECONNREFUSED';
      mockedAxios.post.mockRejectedValueOnce(connectionError);

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      await expect(updateModulesConfiguration(mockModules, 'entity-123'))
        .rejects.toThrow('connect ECONNREFUSED 127.0.0.1:3000');

      expect(consoleSpy).toHaveBeenCalledWith('updateModulesConfiguration: API call failed:', connectionError);

      consoleSpy.mockRestore();
    });
  });

  describe('Type Definitions and Interfaces', () => {
    it('should have correct ModuleDto structure', () => {
      const moduleDto: ModuleDto = {
        ModuleId: 1,
        ModuleName: 'Budgeting',
        ModuleDescription: 'This module enables planning financial goals',
        ToggleSwitch: true
      };

      expect(moduleDto.ModuleId).toBe(1);
      expect(moduleDto.ModuleName).toBe('Budgeting');
      expect(moduleDto.ModuleDescription).toBe('This module enables planning financial goals');
      expect(moduleDto.ToggleSwitch).toBe(true);
    });

    it('should have correct ModuleModel structure', () => {
      const moduleModel: ModuleModel = {
        id: '1',
        name: 'Budgeting',
        description: 'This module enables planning financial goals',
        isEnabled: true,
        isConfigured: false,
        entityId: 'entity-123'
      };

      expect(moduleModel.id).toBe('1');
      expect(moduleModel.name).toBe('Budgeting');
      expect(moduleModel.description).toBe('This module enables planning financial goals');
      expect(moduleModel.isEnabled).toBe(true);
      expect(moduleModel.isConfigured).toBe(false);
      expect(moduleModel.entityId).toBe('entity-123');
    });

    it('should allow optional entityId in ModuleModel', () => {
      const moduleModel: ModuleModel = {
        id: '1',
        name: 'Budgeting',
        description: 'This module enables planning financial goals',
        isEnabled: true,
        isConfigured: false
      };

      expect(moduleModel.entityId).toBeUndefined();
    });

    it('should validate ModuleDto with different data types', () => {
      const moduleDto: ModuleDto = {
        ModuleId: 999,
        ModuleName: 'Test Module',
        ModuleDescription: 'Test Description',
        ToggleSwitch: false
      };

      expect(typeof moduleDto.ModuleId).toBe('number');
      expect(typeof moduleDto.ModuleName).toBe('string');
      expect(typeof moduleDto.ModuleDescription).toBe('string');
      expect(typeof moduleDto.ToggleSwitch).toBe('boolean');
    });

    it('should validate ModuleModel with all properties', () => {
      const moduleModel: ModuleModel = {
        id: 'test-id-123',
        name: 'Test Module Name',
        description: 'Test Module Description',
        isEnabled: true,
        isConfigured: true,
        entityId: 'test-entity-456'
      };

      expect(typeof moduleModel.id).toBe('string');
      expect(typeof moduleModel.name).toBe('string');
      expect(typeof moduleModel.description).toBe('string');
      expect(typeof moduleModel.isEnabled).toBe('boolean');
      expect(typeof moduleModel.isConfigured).toBe('boolean');
      expect(typeof moduleModel.entityId).toBe('string');
    });

    it('should handle ModuleDto with zero values', () => {
      const moduleDto: ModuleDto = {
        ModuleId: 0,
        ModuleName: '',
        ModuleDescription: '',
        ToggleSwitch: false
      };

      expect(moduleDto.ModuleId).toBe(0);
      expect(moduleDto.ModuleName).toBe('');
      expect(moduleDto.ModuleDescription).toBe('');
      expect(moduleDto.ToggleSwitch).toBe(false);
    });

    it('should handle ModuleModel with empty strings', () => {
      const moduleModel: ModuleModel = {
        id: '',
        name: '',
        description: '',
        isEnabled: false,
        isConfigured: false,
        entityId: ''
      };

      expect(moduleModel.id).toBe('');
      expect(moduleModel.name).toBe('');
      expect(moduleModel.description).toBe('');
      expect(moduleModel.isEnabled).toBe(false);
      expect(moduleModel.isConfigured).toBe(false);
      expect(moduleModel.entityId).toBe('');
    });
  });

  describe('CSV parsing edge cases', () => {
    it('should handle CSV data with extra whitespace', async () => {
      const mockResponse = {
        data: {
          status: 'Ok',
          data: [{
            key: 'systemmodule',
            value: {
              csvData: [
                'ModuleId|ModuleName|ModuleDescription|ToggleSwitch',
                ' 1 | "Budgeting" | "This module enables planning financial goals" | true '
              ]
            }
          }]
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await fetchModulesFromApi();

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        id: '1',
        name: 'Budgeting',
        description: 'This module enables planning financial goals',
        isEnabled: true,
        isConfigured: false,
        entityId: undefined
      });
    });

    it('should handle CSV data with missing values', async () => {
      const mockResponse = {
        data: {
          status: 'Ok',
          data: [{
            key: 'systemmodule',
            value: {
              csvData: [
                'ModuleId|ModuleName|ModuleDescription|ToggleSwitch',
                '1||This module enables planning financial goals|true',
                '2|Inventory Planning||false'
              ]
            }
          }]
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await fetchModulesFromApi();

      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('');
      expect(result[1].description).toBe('');
    });

    it('should handle CSV data with invalid ModuleId', async () => {
      const mockResponse = {
        data: {
          status: 'Ok',
          data: [{
            key: 'systemmodule',
            value: {
              csvData: [
                'ModuleId|ModuleName|ModuleDescription|ToggleSwitch',
                'invalid|Budgeting|This module enables planning financial goals|true'
              ]
            }
          }]
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await fetchModulesFromApi();

      expect(result).toHaveLength(1);
      expect(result[0].id).toBe('0'); // parseInt('invalid') returns NaN, || 0 returns 0
    });

    it('should handle CSV data with newline characters', async () => {
      const mockResponse = {
        data: {
          status: 'Ok',
          data: [{
            key: 'systemmodule',
            value: {
              csvData: [
                'ModuleId|ModuleName|ModuleDescription|ToggleSwitch',
                '1|Budgeting|This module enables planning\nfinancial goals|true'
              ]
            }
          }]
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await fetchModulesFromApi();

      expect(result).toHaveLength(1);
      expect(result[0].description).toBe('This module enables planning\nfinancial goals');
    });

    it('should handle CSV data with tab characters', async () => {
      const mockResponse = {
        data: {
          status: 'Ok',
          data: [{
            key: 'systemmodule',
            value: {
              csvData: [
                'ModuleId|ModuleName|ModuleDescription|ToggleSwitch',
                '1|Budgeting|This module enables planning\tfinancial goals|true'
              ]
            }
          }]
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await fetchModulesFromApi();

      expect(result).toHaveLength(1);
      expect(result[0].description).toBe('This module enables planning\tfinancial goals');
    });
  });

  describe('Performance and Stress Tests', () => {
    it('should handle large CSV data efficiently', async () => {
      const largeCsvData = [
        'ModuleId|ModuleName|ModuleDescription|ToggleSwitch',
        ...Array.from({ length: 1000 }, (_, index) => 
          `${index + 1}|Module ${index + 1}|Description for module ${index + 1}|${index % 2 === 0}`
        )
      ];

      const mockResponse = {
        data: {
          status: 'Ok',
          data: [{
            key: 'systemmodule',
            value: {
              csvData: largeCsvData
            }
          }]
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const startTime = Date.now();
      const result = await fetchModulesFromApi();
      const endTime = Date.now();

      expect(result).toHaveLength(1000);
      expect(endTime - startTime).toBeLessThan(30000); // Should complete within 30 seconds
    });

    it('should handle concurrent API calls', async () => {
      const mockResponse = {
        data: {
          status: 'Ok',
          data: [{
            key: 'systemmodule',
            value: {
              csvData: [
                'ModuleId|ModuleName|ModuleDescription|ToggleSwitch',
                '1|Budgeting|This module enables planning financial goals|true'
              ]
            }
          }]
        }
      };

      mockedAxios.post.mockResolvedValue(mockResponse);

      const promises = Array.from({ length: 10 }, () => fetchModulesFromApi());
      const results = await Promise.all(promises);

      expect(results).toHaveLength(10);
      results.forEach(result => {
        expect(result).toHaveLength(1);
        expect(result[0].name).toBe('Budgeting');
      });
    });
  });

  describe('Jest Mock Verification', () => {
    it('should verify axios mock is properly configured', () => {
      expect(mockedAxios.post).toBeDefined();
      expect(jest.isMockFunction(mockedAxios.post)).toBe(true);
    });

    it('should verify environment variable mocking', () => {
      expect(process.env.REACT_APP_DATA_API_URL).toBe('https://localhost:3000');
    });

    it('should verify mock cleanup between tests', () => {
      expect(mockedAxios.post).toHaveBeenCalledTimes(0);
    });

    it('should verify console.error mock functionality', () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();
      
      console.error('Test error message');
      
      expect(consoleSpy).toHaveBeenCalledWith('Test error message');
      
      consoleSpy.mockRestore();
    });
  });

  describe('Error Boundary Tests', () => {
    it('should handle undefined response data gracefully', async () => {
      const mockResponse = {
        data: undefined
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await fetchModulesFromApi();

      expect(result).toEqual([]);
    });

    it('should handle null response gracefully', async () => {
      const mockResponse = null;

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await fetchModulesFromApi();

      expect(result).toEqual([]);
    });

    it('should handle malformed response structure', async () => {
      const mockResponse = {
        data: {
          status: 'Ok',
          data: [{
            key: 'systemmodule',
            value: {
              csvData: 'not an array' // Should be array but is string
            }
          }]
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await fetchModulesFromApi();

      expect(result).toEqual([]);
    });

    it('should handle missing csvData property', async () => {
      const mockResponse = {
        data: {
          status: 'Ok',
          data: [{
            key: 'systemmodule',
            value: {
              // csvData property is missing
            }
          }]
        }
      };

      mockedAxios.post.mockResolvedValueOnce(mockResponse);

      const result = await fetchModulesFromApi();

      expect(result).toEqual([]);
    });
  });

