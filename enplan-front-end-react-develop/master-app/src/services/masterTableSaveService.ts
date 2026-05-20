import axios from 'axios';

/**
 * Master Table Save Service
 * Handles saving master table configurations with dynamic column mappings
 */

export interface ColumnMapping {
  columnName: string;
  dataType: string;
  isNullable: boolean;
  isPrimaryKey: boolean;
  isUniqueColumn: boolean;
  transformExpression: string | null;
  enablePermissionFilter: boolean;
  columnMappingType?: string; // Optional field
  sourceColumn?: string | null; // Optional field
}

export interface MasterTableConfig {
  sourceDatabaseId: string;
  tableName: string;
  groupName: string;
  isDependentMaster: boolean;
  enableBuddy: boolean;
  columnMappings: ColumnMapping[];
  importSqlQuery?: string | null;
}

export interface MasterTableSaveResponse {
  success: boolean;
  message?: string;
  data?: any;
  status?: string;
}

/**
 * Get the base URL for the Master Table API
 * Prioritizes environment variable, falls back to localhost
 */
function getMasterTableApiBaseUrl(): string {
  if (process.env.REACT_APP_DATA_API_URL) {
    return process.env.REACT_APP_DATA_API_URL;
    }

  return 'http://localhost:50005';
}

/**
 * Clean column mapping to remove optional fields if they are undefined or null
 */
function cleanColumnMapping(column: ColumnMapping): any {
  const cleaned: any = {
    columnName: column.columnName,
    dataType: column.dataType,
    isNullable: column.isNullable,
    isPrimaryKey: column.isPrimaryKey,
    isUniqueColumn: column.isUniqueColumn,
    transformExpression: column.transformExpression,
    enablePermissionFilter: column.enablePermissionFilter,
  };

  // Only include optional fields if they are defined
  if (column.columnMappingType !== undefined && column.columnMappingType !== null) {
    cleaned.columnMappingType = column.columnMappingType;
  }

  if (column.sourceColumn !== undefined && column.sourceColumn !== null) {
    cleaned.sourceColumn = column.sourceColumn;
  }

  return cleaned;
}

/**
 * Prepare the master table configuration payload
 * Ensures optional fields are handled correctly
 */
export function prepareMasterTablePayload(config: MasterTableConfig): any {
  const payload: any = {
    sourceDatabaseId: config.sourceDatabaseId || '019c70cd-3655-78b1-a6b5-81a6bbcb02b7',
    tableName: config.tableName,
    groupName: config.groupName,
    isDependentMaster: config.isDependentMaster,
    enableBuddy: config.enableBuddy,
    columnMappings: config.columnMappings.map(cleanColumnMapping),
  };

  // Only include importSqlQuery if it's defined and not null
  if (config.importSqlQuery !== undefined && config.importSqlQuery !== null) {
    payload.importSqlQuery = config.importSqlQuery;
  }

  return payload;
}

/**
 * Save master table configuration to the API
 * @param config - Master table configuration object
 * @returns Promise with save response
 */
export async function saveMasterTableConfiguration(
  config: MasterTableConfig
): Promise<MasterTableSaveResponse> {
  const API_BASE_URL = getMasterTableApiBaseUrl();
  const API_PATH = '/api/v1/data/MasterTables/Save';
  const endpoint = `${API_BASE_URL}${API_PATH}`;

  console.log('Master Table Save: Request payload', config);
  console.log('Master Table Save: Endpoint URL', endpoint);

  try {
    const payload = prepareMasterTablePayload(config);
    
    console.log('Master Table Save: Cleaned payload', JSON.stringify(payload, null, 2));

    const response = await axios.post(endpoint, payload, {
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true,
      timeout: 30000, // 30 second timeout
    });

    console.log('Master Table Save: Response status', response.status);
    console.log('Master Table Save: Response data', response.data);

    return parseMasterTableSaveResponse(response);
  } catch (error: any) {
    return handleMasterTableSaveError(error, endpoint);
  }
}

/**
 * Parse the API response and normalize to a common format
 */
function parseMasterTableSaveResponse(response: any): MasterTableSaveResponse {
  const responseData = response.data;

  // Handle various response formats
  if (typeof responseData === 'object' && responseData !== null) {
    // Check for explicit success flag
    if ('success' in responseData) {
      return {
        success: Boolean(responseData.success),
        message: responseData.message || 'Master table configuration saved successfully',
        data: responseData.data || responseData,
        status: responseData.status,
      };
    }

    // Check for status field
    if ('status' in responseData) {
      const status = String(responseData.status).toLowerCase();
      const isSuccess = status === 'ok' || status === 'success';
      return {
        success: isSuccess,
        message: responseData.message || (isSuccess ? 'Master table configuration saved successfully' : 'Failed to save master table configuration'),
        data: responseData,
        status: responseData.status,
      };
    }

    // If response is 200 and has data, consider it success
    if (response.status === 200) {
      return {
        success: true,
        message: 'Master table configuration saved successfully',
        data: responseData,
      };
    }
  }

  // Default to success if status code is 200/201
  if (response.status === 200 || response.status === 201) {
    return {
      success: true,
      message: 'Master table configuration saved successfully',
      data: responseData,
    };
  }

  return {
    success: false,
    message: 'Unexpected response format',
    data: responseData,
  };
}

/**
 * Handle API errors and return appropriate error response
 */
function handleMasterTableSaveError(error: any, endpoint: string): MasterTableSaveResponse {
  console.error('Master Table Save: API call failed', error);
  console.error('Master Table Save: Endpoint', endpoint);

  let errorMessage = 'Failed to save master table configuration';

  if (error.response) {
    // Server responded with error status
    console.error('Master Table Save: Error response status', error.response.status);
    console.error('Master Table Save: Error response data', error.response.data);

    errorMessage = error.response.data?.message 
      || error.response.data?.error 
      || error.response.statusText 
      || errorMessage;

    return {
      success: false,
      message: errorMessage,
      data: error.response.data,
      status: error.response.status,
    };
  } else if (error.request) {
    // Request was made but no response received
    console.error('Master Table Save: No response received', error.request);
    errorMessage = 'No response from server. Please check your network connection.';
  } else {
    // Error in setting up the request
    console.error('Master Table Save: Error message', error.message);
    errorMessage = error.message || errorMessage;
  }

  return {
    success: false,
    message: errorMessage,
  };
}

/**
 * Helper function to create a basic column mapping
 */
export function createColumnMapping(
  columnName: string,
  dataType: string,
  options?: {
    isNullable?: boolean;
    isPrimaryKey?: boolean;
    isUniqueColumn?: boolean;
    transformExpression?: string | null;
    enablePermissionFilter?: boolean;
    columnMappingType?: string;
    sourceColumn?: string | null;
  }
): ColumnMapping {
  const {
    isNullable = false,
    isPrimaryKey = false,
    isUniqueColumn = false,
    transformExpression = null,
    enablePermissionFilter = false,
    columnMappingType,
    sourceColumn,
  } = options || {};

  const mapping: ColumnMapping = {
    columnName,
    dataType,
    isNullable,
    isPrimaryKey,
    isUniqueColumn,
    transformExpression,
    enablePermissionFilter,
  };

  if (columnMappingType !== undefined) {
    mapping.columnMappingType = columnMappingType;
  }

  if (sourceColumn !== undefined) {
    mapping.sourceColumn = sourceColumn;
  }

  return mapping;
}

/**
 * Helper function to create a default master table configuration
 */
export function createMasterTableConfig(
  tableName: string,
  groupName: string,
  columnMappings: ColumnMapping[],
  sourceDatabaseId: string = '019c70cd-3655-78b1-a6b5-81a6bbcb02b7',
  isDependentMaster: boolean = false,
  enableBuddy: boolean = false,
  importSqlQuery?: string | null
): MasterTableConfig {
  return {
    sourceDatabaseId,
    tableName,
    groupName,
    isDependentMaster,
    enableBuddy,
    columnMappings,
    importSqlQuery,
  };
}

export default {
  saveMasterTableConfiguration,
  createColumnMapping,
  createMasterTableConfig,
  prepareMasterTablePayload,
};
