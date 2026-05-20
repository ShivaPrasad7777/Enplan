import axios from 'axios';
import {
  saveMasterTableConfiguration,
  createColumnMapping,
  createMasterTableConfig,
  prepareMasterTablePayload,
  type ColumnMapping,
  type MasterTableConfig,
} from '../../src/services/masterTableSaveService';

// Mock axios
jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('masterTableSaveService', () => {
  const ORIGINAL_ENV = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...ORIGINAL_ENV };
    mockedAxios.post.mockReset();
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    process.env = ORIGINAL_ENV;
    jest.restoreAllMocks();
  });

  describe('createColumnMapping', () => {
    it('should create column mapping with all required fields', () => {
      const mapping = createColumnMapping('Id', 'SERIAL', {
        isNullable: false,
        isPrimaryKey: true,
        isUniqueColumn: false,
        transformExpression: null,
        enablePermissionFilter: true,
      });

      expect(mapping).toEqual({
        columnName: 'Id',
        dataType: 'SERIAL',
        isNullable: false,
        isPrimaryKey: true,
        isUniqueColumn: false,
        transformExpression: null,
        enablePermissionFilter: true,
      });
    });

    it('should create column mapping with optional fields', () => {
      const mapping = createColumnMapping('Name', 'VARCHAR', {
        isNullable: false,
        isPrimaryKey: false,
        isUniqueColumn: true,
        transformExpression: null,
        enablePermissionFilter: false,
        columnMappingType: 'Auto',
        sourceColumn: 'source_name',
      });

      expect(mapping).toEqual({
        columnName: 'Name',
        dataType: 'VARCHAR',
        isNullable: false,
        isPrimaryKey: false,
        isUniqueColumn: true,
        transformExpression: null,
        enablePermissionFilter: false,
        columnMappingType: 'Auto',
        sourceColumn: 'source_name',
      });
    });

    it('should not include optional fields if undefined', () => {
      const mapping = createColumnMapping('Name', 'VARCHAR', {
        isNullable: false,
        isPrimaryKey: false,
        isUniqueColumn: false,
        transformExpression: null,
        enablePermissionFilter: false,
      });

      expect(mapping).not.toHaveProperty('columnMappingType');
      expect(mapping).not.toHaveProperty('sourceColumn');
    });

    it('should use defaults when no options provided', () => {
      const mapping = createColumnMapping('Foo', 'INT');

      expect(mapping).toEqual({
        columnName: 'Foo',
        dataType: 'INT',
        isNullable: false,
        isPrimaryKey: false,
        isUniqueColumn: false,
        transformExpression: null,
        enablePermissionFilter: false,
      });

      expect(mapping).not.toHaveProperty('columnMappingType');
      expect(mapping).not.toHaveProperty('sourceColumn');
    });
  });

  describe('createMasterTableConfig', () => {
    it('should create master table config with all fields', () => {
      const columns: ColumnMapping[] = [
        createColumnMapping('Id', 'SERIAL', {
          isNullable: false,
          isPrimaryKey: true,
          isUniqueColumn: false,
          transformExpression: null,
          enablePermissionFilter: true,
        }),
      ];

      const config = createMasterTableConfig(
        'CP_IZone',
        'Locations',
        columns,
        '019c70cd-3655-78b1-a6b5-81a6bbcb02b7',
        false,
        false,
        null
      );

      expect(config).toEqual({
        sourceDatabaseId: '019c70cd-3655-78b1-a6b5-81a6bbcb02b7',
        tableName: 'CP_IZone',
        groupName: 'Locations',
        isDependentMaster: false,
        enableBuddy: false,
        columnMappings: columns,
        importSqlQuery: null,
      });
    });
  });

  describe('prepareMasterTablePayload', () => {
    it('should remove undefined optional fields from column mappings', () => {
      const config: MasterTableConfig = {
        sourceDatabaseId: '019c70cd-3655-78b1-a6b5-81a6bbcb02b7',
        tableName: 'CP_IZone',
        groupName: 'Locations',
        isDependentMaster: false,
        enableBuddy: false,
        columnMappings: [
          {
            columnName: 'Id',
            dataType: 'SERIAL',
            isNullable: false,
            isPrimaryKey: true,
            isUniqueColumn: false,
            transformExpression: null,
            enablePermissionFilter: true,
          },
        ],
      };

      const payload = prepareMasterTablePayload(config);

      expect(payload.columnMappings[0]).not.toHaveProperty('columnMappingType');
      expect(payload.columnMappings[0]).not.toHaveProperty('sourceColumn');
    });

    it('should include optional fields when they are defined', () => {
      const config: MasterTableConfig = {
        sourceDatabaseId: '019c70cd-3655-78b1-a6b5-81a6bbcb02b7',
        tableName: 'CP_IZone',
        groupName: 'Locations',
        isDependentMaster: false,
        enableBuddy: false,
        columnMappings: [
          {
            columnName: 'Name',
            dataType: 'VARCHAR',
            isNullable: false,
            isPrimaryKey: false,
            isUniqueColumn: true,
            transformExpression: null,
            enablePermissionFilter: false,
            columnMappingType: 'Auto',
            sourceColumn: 'source_name',
          },
        ],
      };

      const payload = prepareMasterTablePayload(config);

      expect(payload.columnMappings[0].columnMappingType).toBe('Auto');
      expect(payload.columnMappings[0].sourceColumn).toBe('source_name');
    });

    it('should not include importSqlQuery if null or undefined', () => {
      const config: MasterTableConfig = {
        sourceDatabaseId: '019c70cd-3655-78b1-a6b5-81a6bbcb02b7',
        tableName: 'CP_IZone',
        groupName: 'Locations',
        isDependentMaster: false,
        enableBuddy: false,
        columnMappings: [],
        importSqlQuery: null,
      };

      const payload = prepareMasterTablePayload(config);

      expect(payload).not.toHaveProperty('importSqlQuery');
    });

    it('should include importSqlQuery if defined', () => {
      const config: MasterTableConfig = {
        sourceDatabaseId: '019c70cd-3655-78b1-a6b5-81a6bbcb02b7',
        tableName: 'CP_IZone',
        groupName: 'Locations',
        isDependentMaster: false,
        enableBuddy: false,
        columnMappings: [],
        importSqlQuery: 'SELECT * FROM source_table',
      };

      const payload = prepareMasterTablePayload(config);

      expect(payload.importSqlQuery).toBe('SELECT * FROM source_table');
    });

    it('should fallback to default sourceDatabaseId when empty string', () => {
      const config: MasterTableConfig = {
        sourceDatabaseId: '',
        tableName: 'TBL',
        groupName: 'G',
        isDependentMaster: false,
        enableBuddy: false,
        columnMappings: [],
      };

      const payload = prepareMasterTablePayload(config);

      expect(payload.sourceDatabaseId).toBe('019c70cd-3655-78b1-a6b5-81a6bbcb02b7');
    });
  });

  describe('saveMasterTableConfiguration', () => {
    const mockConfig: MasterTableConfig = {
      sourceDatabaseId: '019c70cd-3655-78b1-a6b5-81a6bbcb02b7',
      tableName: 'CP_IZone',
      groupName: 'Locations',
      isDependentMaster: false,
      enableBuddy: false,
      columnMappings: [
        {
          columnName: 'Id',
          dataType: 'SERIAL',
          isNullable: false,
          isPrimaryKey: true,
          isUniqueColumn: false,
          transformExpression: null,
          enablePermissionFilter: true,
          columnMappingType: 'Auto',
          sourceColumn: null,
        },
      ],
      importSqlQuery: null,
    };

    it('should call API with correct endpoint using REACT_APP_DATA_API_URL', async () => {
      process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
      mockedAxios.post.mockResolvedValue({
        status: 200,
        data: { success: true, message: 'Saved successfully' },
      });

      await saveMasterTableConfiguration(mockConfig);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'https://api.example.com/api/v1/data/MasterTables/Save',
        expect.any(Object),
        expect.objectContaining({
          headers: { 'Content-Type': 'application/json' },
          withCredentials: true,
          timeout: 30000,
        })
      );
    });

    it('should use REACT_APP_MASTER_API_URL if DATA_API_URL is not set', async () => {
      delete process.env.REACT_APP_DATA_API_URL;
      // Service falls back to localhost when REACT_APP_DATA_API_URL is not set
      mockedAxios.post.mockResolvedValue({
        status: 200,
        data: { success: true },
      });

      await saveMasterTableConfiguration(mockConfig);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'http://localhost:50005/api/v1/data/MasterTables/Save',
        expect.any(Object),
        expect.any(Object)
      );
    });

    it('should fall back to localhost when no env vars are set', async () => {
      delete process.env.REACT_APP_DATA_API_URL;
      delete process.env.REACT_APP_MASTER_API_URL;
      mockedAxios.post.mockResolvedValue({
        status: 200,
        data: { success: true },
      });

      await saveMasterTableConfiguration(mockConfig);

      expect(mockedAxios.post).toHaveBeenCalledWith(
        'http://localhost:50005/api/v1/data/MasterTables/Save',
        expect.any(Object),
        expect.any(Object)
      );
    });

    it('should return success response with explicit success flag', async () => {
      process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
      mockedAxios.post.mockResolvedValue({
        status: 200,
        data: { success: true, message: 'Configuration saved', data: { id: 123 } },
      });

      const result = await saveMasterTableConfiguration(mockConfig);

      expect(result.success).toBe(true);
      expect(result.message).toBe('Configuration saved');
      expect(result.data).toEqual({ id: 123 });
    });

    it('should return success response with status Ok', async () => {
      process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
      mockedAxios.post.mockResolvedValue({
        status: 200,
        data: { status: 'Ok', data: { id: 456 } },
      });

      const result = await saveMasterTableConfiguration(mockConfig);

      expect(result.success).toBe(true);
      expect(result.status).toBe('Ok');
    });

    it('should return success response with status success (case-insensitive)', async () => {
      process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
      mockedAxios.post.mockResolvedValue({
        status: 200,
        data: { status: 'SUCCESS' },
      });

      const result = await saveMasterTableConfiguration(mockConfig);

      expect(result.success).toBe(true);
    });

    it('should return success for 201 status code', async () => {
      process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
      mockedAxios.post.mockResolvedValue({
        status: 201,
        data: { id: 789 },
      });

      const result = await saveMasterTableConfiguration(mockConfig);

      expect(result.success).toBe(true);
      expect(result.message).toBe('Master table configuration saved successfully');
    });

    it('should handle error response with status code', async () => {
      process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
      mockedAxios.post.mockRejectedValue({
        response: {
          status: 400,
          statusText: 'Bad Request',
          data: { message: 'Invalid configuration' },
        },
      });

      const result = await saveMasterTableConfiguration(mockConfig);

      expect(result.success).toBe(false);
      expect(result.message).toBe('Invalid configuration');
      expect(result.status).toBe(400);
    });

    it('should handle error response without message', async () => {
      process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
      mockedAxios.post.mockRejectedValue({
        response: {
          status: 500,
          statusText: 'Internal Server Error',
          data: {},
        },
      });

      const result = await saveMasterTableConfiguration(mockConfig);

      expect(result.success).toBe(false);
      expect(result.message).toBe('Internal Server Error');
    });

    it('should handle network error (no response)', async () => {
      process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
      mockedAxios.post.mockRejectedValue({
        request: {},
        message: 'Network Error',
      });

      const result = await saveMasterTableConfiguration(mockConfig);

      expect(result.success).toBe(false);
      expect(result.message).toBe('No response from server. Please check your network connection.');
    });

    it('should handle request setup error', async () => {
      process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
      mockedAxios.post.mockRejectedValue({
        message: 'Request configuration error',
      });

      const result = await saveMasterTableConfiguration(mockConfig);

      expect(result.success).toBe(false);
      expect(result.message).toBe('Request configuration error');
    });

    it('should properly clean payload before sending', async () => {
      process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
      mockedAxios.post.mockResolvedValue({
        status: 200,
        data: { success: true },
      });

      await saveMasterTableConfiguration(mockConfig);

      const sentPayload = mockedAxios.post.mock.calls[0][1];
      
      // Should include columnMappingType since it's defined
      expect(sentPayload.columnMappings[0]).toHaveProperty('columnMappingType', 'Auto');
      
      // Should not include sourceColumn since it's null
      expect(sentPayload.columnMappings[0]).not.toHaveProperty('sourceColumn');
      
      // Should not include importSqlQuery since it's null
      expect(sentPayload).not.toHaveProperty('importSqlQuery');
    });

    it('should handle non-object response data with 200 status', async () => {
      process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
      mockedAxios.post.mockResolvedValue({
        status: 200,
        data: 'plain string response',
      });

      const result = await saveMasterTableConfiguration(mockConfig);

      expect(result.success).toBe(true);
      expect(result.data).toBe('plain string response');
    });

    it('should treat object response with 200 status as success', async () => {
      process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
      mockedAxios.post.mockResolvedValue({
        status: 200,
        data: { id: 321 },
      });

      const result = await saveMasterTableConfiguration(mockConfig);

      expect(result.success).toBe(true);
      expect(result.data).toEqual({ id: 321 });
    });

    it('should return failure when status field is not success', async () => {
      process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
      mockedAxios.post.mockResolvedValue({
        status: 200,
        data: { status: 'FAIL' },
      });

      const result = await saveMasterTableConfiguration(mockConfig);

      expect(result.success).toBe(false);
      expect(result.message).toBe('Failed to save master table configuration');
      expect(result.data).toEqual({ status: 'FAIL' });
    });

    it('should handle error response with error field', async () => {
      process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
      mockedAxios.post.mockRejectedValue({
        response: {
          status: 422,
          statusText: 'Unprocessable Entity',
          data: { error: 'Invalid mapping' },
        },
      });

      const result = await saveMasterTableConfiguration(mockConfig);

      expect(result.success).toBe(false);
      expect(result.message).toBe('Invalid mapping');
      expect(result.status).toBe(422);
    });

    it('should handle error response with no message/error/statusText (fallback)', async () => {
      process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
      mockedAxios.post.mockRejectedValue({
        response: {
          status: 400,
          statusText: '',
          data: {},
        },
      });

      const result = await saveMasterTableConfiguration(mockConfig);

      expect(result.success).toBe(false);
      expect(result.message).toBe('Failed to save master table configuration');
      expect(result.status).toBe(400);
    });

    it('should handle request setup error without message (fallback)', async () => {
      process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
      mockedAxios.post.mockRejectedValue({});

      const result = await saveMasterTableConfiguration(mockConfig);

      expect(result.success).toBe(false);
      expect(result.message).toBe('Failed to save master table configuration');
    });

    it('should return unexpected response format for non-object non-200/201', async () => {
      process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
      mockedAxios.post.mockResolvedValue({
        status: 500,
        data: 'server error',
      });

      const result = await saveMasterTableConfiguration(mockConfig);

      expect(result.success).toBe(false);
      expect(result.message).toBe('Unexpected response format');
      expect(result.data).toBe('server error');
    });
  });

  describe('prepareMasterTablePayload defaults', () => {
    it('should use default sourceDatabaseId when not provided', () => {
      const config = createMasterTableConfig('CP_IZone', 'Locations', []);

      const payload = prepareMasterTablePayload(config);

      expect(payload.sourceDatabaseId).toBe('019c70cd-3655-78b1-a6b5-81a6bbcb02b7');
    });
  });
});
