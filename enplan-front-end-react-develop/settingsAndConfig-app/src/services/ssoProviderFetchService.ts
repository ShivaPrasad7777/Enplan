import { 
  parseCsvToDtos, 
  createSqlQueryConfig
} from 'commonApp/apiServiceUtils';
import { executeQueryAndParse } from './fetchServiceHelper';

export interface SsoProviderDto {
  provider_id: string;
  name: string;
  description?: string;
  is_active: boolean;
  is_enable: boolean;
  created_at: string;
  updated_at: string;
}

export interface SsoProviderModel {
  provider_id: string;
  name: string;
  description?: string;
  is_active: boolean;
  is_enable: boolean;
  created_at: string;
  updated_at: string;
}

// SSO Provider specific column configuration
const ssoProviderColumns = [
  { dboName: 'sso_provider', columnName: 'provider_id', dataType: 'SERIAL', aliasName: 'provider_id', output: true },
  { dboName: 'sso_provider', columnName: 'name', dataType: 'string', aliasName: 'name', output: true },
  { dboName: 'sso_provider', columnName: 'description', dataType: 'string', aliasName: 'description', output: true },
  { dboName: 'sso_provider', columnName: 'is_active', dataType: 'boolean', aliasName: 'is_active', output: true },
  { dboName: 'sso_provider', columnName: 'is_enable', dataType: 'boolean', aliasName: 'is_enable', output: true },
  { dboName: 'sso_provider', columnName: 'created_at', dataType: 'timestamp', aliasName: 'created_at', output: true },
  { dboName: 'sso_provider', columnName: 'updated_at', dataType: 'timestamp', aliasName: 'updated_at', output: true }
];

// SSO Provider specific search filter - Show all providers
const ssoProviderSearchFilter = {
  conditionOperator: 0,
  filters: [] // Empty filters to show all providers
};

function mapDtoToModel(dto: SsoProviderDto): SsoProviderModel {
  return {
    provider_id: dto.provider_id,
    name: dto.name,
    description: dto.description,
    is_active: dto.is_active,
    is_enable: dto.is_enable,
    created_at: dto.created_at,
    updated_at: dto.updated_at,
  };
}

function mapRecordsToModels(records: any[]): SsoProviderModel[] {
  const models = records.map((record: any) => mapDtoToModel(record as SsoProviderDto));
  console.log('fetchSsoProvidersFromApi: Mapped models from records:', models);
  return models;
}

// Response-shape parsing is handled by `executeQueryAndParse` in fetchServiceHelper.

export async function fetchSsoProvidersFromApi(): Promise<SsoProviderModel[]> {
  // Create SQL query configuration using common utility
  const queryConfig = createSqlQueryConfig(
    'sso_provider',
    'sso_provider',
    ssoProviderColumns,
    ssoProviderSearchFilter
  );
  return executeQueryAndParse<SsoProviderModel>(queryConfig, 'sso_provider', mapRecordsToModels, parseAndMapData);
}

function parseAndMapData(csvData: string[]): SsoProviderModel[] {
    // Parse CSV data using common utility
    const headerMapping = {
      provider_id: 'provider_id',
      name: 'name',
      description: 'description',
      is_active: 'is_active',
      is_enable: 'is_enable',
      created_at: 'created_at',
      updated_at: 'updated_at'
    };

    const dtos = parseCsvToDtos(csvData, headerMapping, (rowData: any) => {
      // Parse boolean fields manually since parseCsvToDtos doesn't handle 'active' or 'enable' in field names
      const parseBool = (v: any): boolean => {
        if (typeof v === 'boolean') return v;
        const s = String(v ?? '').trim().toLowerCase();
        return s === 'true' || s === '1';
      };

      return {
        provider_id: String(rowData.provider_id ?? ''),
        name: String(rowData.name ?? ''),
        description: rowData.description ?? undefined,
        is_active: parseBool(rowData.is_active),
        is_enable: parseBool(rowData.is_enable),
        created_at: String(rowData.created_at ?? ''),
        updated_at: String(rowData.updated_at ?? ''),
      } as SsoProviderDto;
    });

    console.log('fetchSsoProvidersFromApi: parsed DTOs:', dtos);
    const models = dtos.map(mapDtoToModel);
    console.log('fetchSsoProvidersFromApi: mapped models:', models);
    return models;
}

