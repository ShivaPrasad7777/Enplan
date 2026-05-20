import { jest } from '@jest/globals';

// Mock axios before importing the service
const mockAxiosPost = jest.fn();
jest.mock('axios', () => ({
  post: mockAxiosPost,
}));

describe('getTablesSchemaService', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.clearAllMocks();
    mockAxiosPost.mockClear();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe('getApiBaseUrl', () => {
    it('returns REACT_APP_DATA_API_URL when set', async () => {
      process.env.REACT_APP_DATA_API_URL = 'https://api.example.com';
      jest.resetModules();
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');

      mockAxiosPost.mockResolvedValueOnce({
        data: { status: 'Ok', data: [] }
      });

      await getTablesSchema('TestTable');
      
      expect(mockAxiosPost).toHaveBeenCalledWith(
        'https://api.example.com/api/v1/data/Data/GetTablesSchema',
        expect.any(Object),
        expect.any(Object)
      );
    });

    it('returns localhost:50005 when REACT_APP_DATA_API_URL is not set', async () => {
      delete process.env.REACT_APP_DATA_API_URL;
      jest.resetModules();
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');

      mockAxiosPost.mockResolvedValueOnce({
        data: { status: 'Ok', data: [] }
      });

      await getTablesSchema('TestTable');
      
      expect(mockAxiosPost).toHaveBeenCalledWith(
        'http://localhost:50005/api/v1/data/Data/GetTablesSchema',
        expect.any(Object),
        expect.any(Object)
      );
    });
  });

  describe('preparePayload', () => {
    it('handles single table string', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      mockAxiosPost.mockResolvedValueOnce({
        data: { status: 'Ok', data: [] }
      });

      await getTablesSchema('SingleTable');
      
      expect(mockAxiosPost).toHaveBeenCalledWith(
        expect.any(String),
        { tablesList: ['SingleTable'] },
        expect.any(Object)
      );
    });

    it('handles array of tables', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      mockAxiosPost.mockResolvedValueOnce({
        data: { status: 'Ok', data: [] }
      });

      await getTablesSchema(['Table1', 'Table2']);
      
      expect(mockAxiosPost).toHaveBeenCalledWith(
        expect.any(String),
        { tablesList: ['Table1', 'Table2'] },
        expect.any(Object)
      );
    });

    it('includes tableType when provided', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      mockAxiosPost.mockResolvedValueOnce({
        data: { status: 'Ok', data: [] }
      });

      await getTablesSchema('TestTable', { tableType: 1 });
      
      expect(mockAxiosPost).toHaveBeenCalledWith(
        expect.any(String),
        { tablesList: ['TestTable'], tableType: 1 },
        expect.any(Object)
      );
    });

    it('includes tableType when 0 is provided', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      mockAxiosPost.mockResolvedValueOnce({
        data: { status: 'Ok', data: [] }
      });

      await getTablesSchema('TestTable', { tableType: 0 });
      
      expect(mockAxiosPost).toHaveBeenCalledWith(
        expect.any(String),
        { tablesList: ['TestTable'], tableType: 0 },
        expect.any(Object)
      );
    });

    it('includes includeColumns when true', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      mockAxiosPost.mockResolvedValueOnce({
        data: { status: 'Ok', data: [] }
      });

      await getTablesSchema('TestTable', { includeColumns: true });
      
      expect(mockAxiosPost).toHaveBeenCalledWith(
        expect.any(String),
        { tablesList: ['TestTable'], includeColumns: true },
        expect.any(Object)
      );
    });

    it('includes includeColumns when false', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      mockAxiosPost.mockResolvedValueOnce({
        data: { status: 'Ok', data: [] }
      });

      await getTablesSchema('TestTable', { includeColumns: false });
      
      expect(mockAxiosPost).toHaveBeenCalledWith(
        expect.any(String),
        { tablesList: ['TestTable'], includeColumns: false },
        expect.any(Object)
      );
    });

    it('includes both tableType and includeColumns when provided', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      mockAxiosPost.mockResolvedValueOnce({
        data: { status: 'Ok', data: [] }
      });

      await getTablesSchema('TestTable', { tableType: 2, includeColumns: true });
      
      expect(mockAxiosPost).toHaveBeenCalledWith(
        expect.any(String),
        { tablesList: ['TestTable'], tableType: 2, includeColumns: true },
        expect.any(Object)
      );
    });

    it('passes AbortSignal to axios', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      const controller = new AbortController();
      mockAxiosPost.mockResolvedValueOnce({
        data: { status: 'Ok', data: [] }
      });

      await getTablesSchema('TestTable', { signal: controller.signal });
      
      expect(mockAxiosPost).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object),
        expect.objectContaining({
          signal: controller.signal
        })
      );
    });
  });

  describe('getTablesSchema - response normalization', () => {
    it('returns response when data is already in { status, data } shape with columnMappings', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          status: 'Success',
          data: [
            {
              schema: 'dbo',
              database: 'TestDB',
              name: 'Users',
              columnMappings: [
                {
                  columnName: 'Id',
                  dataType: 'int',
                  isNullable: false,
                  isPrimaryKey: true,
                  fullyQualifiedName: 'dbo.Users.Id'
                }
              ],
              foreignKeys: []
            }
          ]
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('Users');

      expect(result.status).toBe('Success');
      expect(result.data).toHaveLength(1);
      expect(result.data[0].columnMappings).toBeDefined();
      expect(result.data[0].columnMappings![0].columnName).toBe('Id');
    });

    it('maps columns to columnMappings when columns array exists', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          status: 'Ok',
          data: [
            {
              schema: 'dbo',
              database: 'TestDB',
              name: 'Products',
              columns: [
                {
                  name: 'ProductId',
                  dataType: 'varchar',
                  isNullable: true,
                  isPrimaryKey: false,
                  fullyQualifiedName: 'dbo.Products.ProductId'
                }
              ],
              foreignKeys: []
            }
          ]
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('Products');

      expect(result.data[0].columnMappings).toHaveLength(1);
      expect(result.data[0].columnMappings![0].columnName).toBe('ProductId');
      expect(result.data[0].columnMappings![0].dataType).toBe('varchar');
      expect(result.data[0].columnMappings![0].isNullable).toBe(true);
      expect(result.data[0].columnMappings![0].isPrimaryKey).toBe(false);
    });

    it('handles column with columnName fallback', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          data: [
            {
              schema: 'dbo',
              database: 'TestDB',
              name: 'TestTable',
              columns: [
                {
                  columnName: 'ColName',
                  dataType: 'int',
                  isNullable: false,
                  isPrimaryKey: true
                }
              ],
              foreignKeys: []
            }
          ]
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('TestTable');

      expect(result.data[0].columnMappings![0].columnName).toBe('ColName');
    });

    it('handles column with datatype fallback (lowercase)', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          data: [
            {
              schema: 'dbo',
              database: 'TestDB',
              name: 'TestTable',
              columns: [
                {
                  name: 'Col1',
                  datatype: 'bigint',
                  isNullable: false,
                  isPrimaryKey: false
                }
              ],
              foreignKeys: []
            }
          ]
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('TestTable');

      expect(result.data[0].columnMappings![0].dataType).toBe('bigint');
    });

    it('handles column with isnullable fallback (lowercase)', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          data: [
            {
              schema: 'dbo',
              database: 'TestDB',
              name: 'TestTable',
              columns: [
                {
                  name: 'Col1',
                  dataType: 'int',
                  isnullable: true,
                  isPrimaryKey: false
                }
              ],
              foreignKeys: []
            }
          ]
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('TestTable');

      expect(result.data[0].columnMappings![0].isNullable).toBe(true);
    });

    it('handles column with isprimarykey fallback (lowercase)', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          data: [
            {
              schema: 'dbo',
              database: 'TestDB',
              name: 'TestTable',
              columns: [
                {
                  name: 'Col1',
                  dataType: 'int',
                  isNullable: false,
                  isprimarykey: true
                }
              ],
              foreignKeys: []
            }
          ]
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('TestTable');

      expect(result.data[0].columnMappings![0].isPrimaryKey).toBe(true);
    });

    it('handles column with isPrimary fallback', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          data: [
            {
              schema: 'dbo',
              database: 'TestDB',
              name: 'TestTable',
              columns: [
                {
                  name: 'Col1',
                  dataType: 'int',
                  isNullable: false,
                  isPrimary: true
                }
              ],
              foreignKeys: []
            }
          ]
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('TestTable');

      expect(result.data[0].columnMappings![0].isPrimaryKey).toBe(true);
    });

    it('handles column with fullyqualifiedname fallback (lowercase)', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          data: [
            {
              schema: 'dbo',
              database: 'TestDB',
              name: 'TestTable',
              columns: [
                {
                  name: 'Col1',
                  dataType: 'int',
                  isNullable: false,
                  isPrimaryKey: false,
                  fullyqualifiedname: 'dbo.test.col1'
                }
              ],
              foreignKeys: []
            }
          ]
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('TestTable');

      expect(result.data[0].columnMappings![0].fullyQualifiedName).toBe('dbo.test.col1');
    });

    it('handles column with fullyQualified fallback', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          data: [
            {
              schema: 'dbo',
              database: 'TestDB',
              name: 'TestTable',
              columns: [
                {
                  name: 'Col1',
                  dataType: 'int',
                  isNullable: false,
                  isPrimaryKey: false,
                  fullyQualified: 'dbo.test.col1'
                }
              ],
              foreignKeys: []
            }
          ]
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('TestTable');

      expect(result.data[0].columnMappings![0].fullyQualifiedName).toBe('dbo.test.col1');
    });

    it('handles missing column properties with defaults', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          data: [
            {
              schema: 'dbo',
              database: 'TestDB',
              name: 'TestTable',
              columns: [
                {
                  // Missing all optional properties
                }
              ],
              foreignKeys: []
            }
          ]
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('TestTable');

      expect(result.data[0].columnMappings![0].columnName).toBe('');
      expect(result.data[0].columnMappings![0].dataType).toBe('');
      expect(result.data[0].columnMappings![0].isNullable).toBe(false);
      expect(result.data[0].columnMappings![0].isPrimaryKey).toBe(false);
      expect(result.data[0].columnMappings![0].fullyQualifiedName).toBeUndefined();
    });

    it('handles Schema fallback (uppercase)', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          data: [
            {
              Schema: 'PUBLIC',
              database: 'TestDB',
              name: 'TestTable',
              columns: [],
              foreignKeys: []
            }
          ]
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('TestTable');

      expect(result.data[0].schema).toBe('PUBLIC');
    });

    it('handles Database fallback (uppercase)', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          data: [
            {
              schema: 'dbo',
              Database: 'MAINDB',
              name: 'TestTable',
              columns: [],
              foreignKeys: []
            }
          ]
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('TestTable');

      expect(result.data[0].database).toBe('MAINDB');
    });

    it('handles Name fallback (uppercase)', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          data: [
            {
              schema: 'dbo',
              database: 'TestDB',
              Name: 'USERS',
              columns: [],
              foreignKeys: []
            }
          ]
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('TestTable');

      expect(result.data[0].name).toBe('USERS');
    });

    it('handles tableName fallback', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          data: [
            {
              schema: 'dbo',
              database: 'TestDB',
              tableName: 'Orders',
              columns: [],
              foreignKeys: []
            }
          ]
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('TestTable');

      expect(result.data[0].name).toBe('Orders');
    });

    it('handles foreign_keys fallback (underscore)', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          data: [
            {
              schema: 'dbo',
              database: 'TestDB',
              name: 'TestTable',
              columns: [],
              foreign_keys: [{ key: 'fk1' }]
            }
          ]
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('TestTable');

      expect(result.data[0].foreignKeys).toEqual([{ key: 'fk1' }]);
    });

    it('handles missing table properties with defaults', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          data: [
            {
              // Missing all properties
            }
          ]
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('TestTable');

      expect(result.data[0].schema).toBe('');
      expect(result.data[0].database).toBe('');
      expect(result.data[0].name).toBe('');
      expect(result.data[0].columnMappings).toEqual([]);
      expect(result.data[0].foreignKeys).toEqual([]);
    });

    it('handles empty columns array', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          data: [
            {
              schema: 'dbo',
              database: 'TestDB',
              name: 'TestTable',
              columns: [],
              foreignKeys: []
            }
          ]
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('TestTable');

      expect(result.data[0].columnMappings).toEqual([]);
    });

    it('handles missing columns property', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          data: [
            {
              schema: 'dbo',
              database: 'TestDB',
              name: 'TestTable',
              foreignKeys: []
            }
          ]
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('TestTable');

      expect(result.data[0].columnMappings).toEqual([]);
    });

    it('handles response without data wrapper', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: [
          {
            schema: 'dbo',
            database: 'TestDB',
            name: 'DirectTable',
            columns: [],
            foreignKeys: []
          }
        ]
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('DirectTable');

      expect(result.data).toHaveLength(1);
      expect(result.data[0].name).toBe('DirectTable');
      expect(result.status).toBe('Ok');
    });

    it('handles response with status field', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          status: 'CustomStatus',
          data: []
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('TestTable');

      expect(result.status).toBe('CustomStatus');
    });

    it('handles non-array response data', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const mockResponse = {
        data: {
          status: 'Ok',
          data: 'not-an-array'
        }
      };
      
      mockAxiosPost.mockResolvedValueOnce(mockResponse);
      const result = await getTablesSchema('TestTable');

      expect(result.data).toEqual([]);
    });

    it('verifies axios call configuration', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      mockAxiosPost.mockResolvedValueOnce({
        data: { status: 'Ok', data: [] }
      });

      await getTablesSchema('TestTable');
      
      expect(mockAxiosPost).toHaveBeenCalledWith(
        expect.any(String),
        expect.any(Object),
        expect.objectContaining({
          headers: { 'Content-Type': 'application/json' },
          withCredentials: true,
          timeout: 30000
        })
      );
    });
  });

  describe('getTablesSchema - error handling', () => {
    it('throws error with message from response.data.message', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const errorResponse = {
        response: {
          data: {
            message: 'Custom error message'
          },
          statusText: 'Bad Request'
        }
      };
      
      mockAxiosPost.mockRejectedValueOnce(errorResponse);

      await expect(getTablesSchema('TestTable')).rejects.toThrow(
        'getTablesSchema error: Custom error message'
      );
    });

    it('throws error with statusText when message is missing', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const errorResponse = {
        response: {
          data: {},
          statusText: 'Internal Server Error'
        }
      };
      
      mockAxiosPost.mockRejectedValueOnce(errorResponse);

      await expect(getTablesSchema('TestTable')).rejects.toThrow(
        'getTablesSchema error: Internal Server Error'
      );
    });

    it('throws generic error message when both message and statusText are missing', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const errorResponse = {
        response: {
          data: {}
        }
      };
      
      mockAxiosPost.mockRejectedValueOnce(errorResponse);

      await expect(getTablesSchema('TestTable')).rejects.toThrow(
        'getTablesSchema error: Request failed'
      );
    });

    it('throws error for request timeout (no response)', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const errorResponse = {
        request: {}
      };
      
      mockAxiosPost.mockRejectedValueOnce(errorResponse);

      await expect(getTablesSchema('TestTable')).rejects.toThrow(
        'getTablesSchema error: No response from server'
      );
    });

    it('rethrows generic errors', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      
      const genericError = new Error('Network error');
      
      mockAxiosPost.mockRejectedValueOnce(genericError);

      await expect(getTablesSchema('TestTable')).rejects.toThrow('Network error');
    });

    it('logs error to console on failure', async () => {
      const { getTablesSchema } = require('../../src/services/getTablesSchemaService');
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      
      const errorResponse = {
        response: {
          data: { message: 'Test error' }
        }
      };
      
      mockAxiosPost.mockRejectedValueOnce(errorResponse);

      try {
        await getTablesSchema('TestTable');
      } catch (e) {
        console.error(e);
        // Expected
      }

      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'getTablesSchema: API call failed',
        errorResponse
      );

      consoleErrorSpy.mockRestore();
    });
  });

  describe('default export', () => {
    it('exports getTablesSchema in default object', () => {
      const serviceModule = require('../../src/services/getTablesSchemaService');
      
      expect(serviceModule.default).toBeDefined();
      expect(serviceModule.default.getTablesSchema).toBeDefined();
      expect(typeof serviceModule.default.getTablesSchema).toBe('function');
    });
  });
});
