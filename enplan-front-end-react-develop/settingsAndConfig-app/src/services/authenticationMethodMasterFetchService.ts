import { 
  parseCsvToDtos, 
  createSqlQueryConfig
} from 'commonApp/apiServiceUtils';
import { executeQueryAndParse } from './fetchServiceHelper';

export interface AuthenticationMethodMasterDto {
  id: string;
  method_name: string;
  description?: string;
  is_active: boolean;
  is_enable: boolean;
}

export interface AuthenticationMethodMasterModel {
  id: string;
  method_name: string;
  description?: string;
  is_active: boolean;
  is_enable: boolean;
}

// Authentication Method Master specific column configuration
const authenticationMethodMasterColumns = [
  { dboName: 'authentication_method_master', columnName: 'id', dataType: 'SERIAL', aliasName: 'id', output: true },
  { dboName: 'authentication_method_master', columnName: 'method_name', dataType: 'string', aliasName: 'method_name', output: true },
  { dboName: 'authentication_method_master', columnName: 'description', dataType: 'string', aliasName: 'description', output: true },
  { dboName: 'authentication_method_master', columnName: 'is_active', dataType: 'boolean', aliasName: 'is_active', output: true },
  { dboName: 'authentication_method_master', columnName: 'is_enable', dataType: 'boolean', aliasName: 'is_enable', output: true }
];

// Authentication Method Master specific search filter - Show all methods
const authenticationMethodMasterSearchFilter = {
  conditionOperator: 0,
  filters: [] // Empty filters to show all methods
};

function mapDtoToModel(dto: AuthenticationMethodMasterDto): AuthenticationMethodMasterModel {
  return {
    id: dto.id,
    method_name: dto.method_name,
    description: dto.description,
    is_active: dto.is_active,
    is_enable: dto.is_enable,
  };
}

export async function fetchAuthenticationMethodMastersFromApi(): Promise<AuthenticationMethodMasterModel[]> {
  // Create SQL query configuration using common utility
  const queryConfig = createSqlQueryConfig(
    'authentication_method_master',
    'authentication_method_master',
    authenticationMethodMasterColumns,
    authenticationMethodMasterSearchFilter
  );
  return executeQueryAndParse<AuthenticationMethodMasterModel>(queryConfig, 'authentication_method_master', (records) => records.map((r: any) => mapDtoToModel(r as AuthenticationMethodMasterDto)), parseAndMapData);
}

function parseAndMapData(csvData: string[]): AuthenticationMethodMasterModel[] {
  // Parse CSV data using common utility
  const headerMapping = {
    id: 'id',
    method_name: 'method_name',
    description: 'description',
    is_active: 'is_active',
    is_enable: 'is_enable'
  };

  const dtos = parseCsvToDtos(csvData, headerMapping, (rowData: any) => {
    // Parse boolean fields manually
    const parseBool = (v: any): boolean => {
      if (typeof v === 'boolean') return v;
      const s = String(v ?? '').trim().toLowerCase();
      return s === 'true' || s === '1';
    };

    return {
      id: String(rowData.id ?? ''),
      method_name: String(rowData.method_name ?? ''),
      description: rowData.description ?? undefined,
      is_active: parseBool(rowData.is_active),
      is_enable: parseBool(rowData.is_enable),
    } as AuthenticationMethodMasterDto;
  });

  console.log('fetchAuthenticationMethodMastersFromApi: parsed DTOs:', dtos);
  const models = dtos.map(mapDtoToModel);
  console.log('fetchAuthenticationMethodMastersFromApi: mapped models:', models);
  return models;
}

