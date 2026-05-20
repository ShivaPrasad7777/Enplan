/**
 * Common API fetch utilities
 * Eliminates duplication of API fetch patterns across services
 */

import {
  parseCsvToDtos,
  createSqlQueryConfig,
  createApiPayload,
} from 'commonApp/apiServiceUtils';
import { extractModelsFromExecuteSqlResponse } from '../services/fetchServiceUtils';

export interface ApiCallConfig<TDto, TModel> {
  tableName: string;
  columns: any[];
  searchFilter: any;
  headerMapping: Record<string, string>;
  dtoTransform: (rowData: any) => TDto;
  modelMap: (dto: TDto) => TModel;
  operationName: string;
}

/**
 * Generic API fetch function with common pattern
 */
export const executeCommonApiFetch = async <TDto, TModel>(
  config: ApiCallConfig<TDto, TModel>
): Promise<TModel[]> => {
  const {
    tableName,
    columns,
    searchFilter,
    headerMapping,
    dtoTransform,
    modelMap,
    operationName
  } = config;

  const queryConfig = createSqlQueryConfig(
    tableName,
    tableName,
    columns,
    searchFilter
  );

  const payload = createApiPayload([queryConfig]);

  console.log(`${operationName}: Request payload:`, JSON.stringify(payload, null, 2));

  const baseUrl = process.env.REACT_APP_DATA_API_URL;
  
  if (!baseUrl) {
    console.error(`${operationName}: REACT_APP_DATA_API_URL environment variable is required`);
    return [];
  }

  try {
    const root = await (await import('../services/executeSqlApi')).executeSqlQueriesPayload(payload);

    console.log(`${operationName}: Full API response:`, JSON.stringify(root, null, 2));

    return extractModelsFromExecuteSqlResponse<TDto, TModel>(
      root,
      tableName,
      parseCsvToDtos,
      headerMapping,
      dtoTransform,
      modelMap
    );
  } catch (error: any) {
    console.error(`${operationName}: Error`, error);
    if (error.response) {
      console.error(`${operationName}: Error response data:`, error.response.data);
      console.error(`${operationName}: Error response status:`, error.response.status);
    }
    return [];
  }
};