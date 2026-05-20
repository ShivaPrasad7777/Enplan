import { 
  parseCsvToDtos, 
  createSqlQueryConfig
} from 'commonApp/apiServiceUtils';
import { executeQueryAndParse } from './fetchServiceHelper';

export interface AuthenticationConfigurationDto {
  id: string;
  AuthenticationType: string;
  Description?: string;
  isConfigure: boolean;
}

export interface AuthenticationConfigurationModel {
  id: string;
  AuthenticationType: string;
  Description?: string;
  isConfigure: boolean;
}

// Authentication Configuration specific column configuration
const authenticationConfigurationColumns = [
  { dboName: 'authentication_configuration', columnName: 'id', dataType: 'SERIAL', aliasName: 'id', output: true },
  { dboName: 'authentication_configuration', columnName: 'AuthenticationType', dataType: 'string', aliasName: 'AuthenticationType', output: true },
  { dboName: 'authentication_configuration', columnName: 'Description', dataType: 'string', aliasName: 'Description', output: true },
  { dboName: 'authentication_configuration', columnName: 'isConfigure', dataType: 'boolean', aliasName: 'isConfigure', output: true }
];

// Authentication Configuration specific search filter - Show all configurations
const authenticationConfigurationSearchFilter = {
  conditionOperator: 0,
  filters: [] // Empty filters to show all configurations
};

function mapDtoToModel(dto: AuthenticationConfigurationDto): AuthenticationConfigurationModel {
  return {
    id: dto.id,
    AuthenticationType: dto.AuthenticationType,
    Description: dto.Description,
    isConfigure: dto.isConfigure,
  };
}

export async function fetchAuthenticationConfigurationsFromApi(): Promise<AuthenticationConfigurationModel[]> {
  // Create SQL query configuration using common utility
  const queryConfig = createSqlQueryConfig(
    'authentication_configuration',
    'authentication_configuration',
    authenticationConfigurationColumns,
    authenticationConfigurationSearchFilter
  );
  return executeQueryAndParse<AuthenticationConfigurationModel>(queryConfig, 'authentication_configuration', (records) => records.map((r: any) => mapDtoToModel(r as AuthenticationConfigurationDto)), parseAndMapData);
}

function parseAndMapData(csvData: string[]): AuthenticationConfigurationModel[] {
  // Parse CSV data using common utility
  const headerMapping = {
    id: 'id',
    AuthenticationType: 'AuthenticationType',
    Description: 'Description',
    isConfigure: 'isConfigure'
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
      AuthenticationType: String(rowData.AuthenticationType ?? ''),
      Description: rowData.Description ?? undefined,
      isConfigure: parseBool(rowData.isConfigure),
    } as AuthenticationConfigurationDto;
  });

  console.log('fetchAuthenticationConfigurationsFromApi: parsed DTOs:', dtos);
  const models = dtos.map(mapDtoToModel);
  console.log('fetchAuthenticationConfigurationsFromApi: mapped models:', models);
  return models;
}

