import { 
  parseCsvToDtos, 
  createSqlQueryConfig
} from 'commonApp/apiServiceUtils';
import { executeQueryAndParse } from './fetchServiceHelper';

export interface AuthenticatorAppConfigDto {
  config_id: string;
  provider_id: string;
  client_id: string;
  client_secret: string;
  idp_url: string;
  redirect_url: string;
  auth_protocol: string;
  user_email: string;
  tenant_id?: string;
  created_at: string;
  updated_at: string;
}

export interface AuthenticatorAppConfigModel {
  config_id: string;
  provider_id: string;
  client_id: string;
  client_secret: string;
  idp_url: string;
  redirect_url: string;
  auth_protocol: string;
  user_email: string;
  tenant_id?: string;
  created_at: string;
  updated_at: string;
}

// Authenticator App Config specific column configuration
const authenticatorAppConfigColumns = [
  { dboName: 'authenticator_app_config', columnName: 'config_id', dataType: 'SERIAL', aliasName: 'config_id', output: true },
  { dboName: 'authenticator_app_config', columnName: 'provider_id', dataType: 'integer', aliasName: 'provider_id', output: true },
  { dboName: 'authenticator_app_config', columnName: 'client_id', dataType: 'string', aliasName: 'client_id', output: true },
  { dboName: 'authenticator_app_config', columnName: 'client_secret', dataType: 'string', aliasName: 'client_secret', output: true },
  { dboName: 'authenticator_app_config', columnName: 'idp_url', dataType: 'string', aliasName: 'idp_url', output: true },
  { dboName: 'authenticator_app_config', columnName: 'redirect_url', dataType: 'string', aliasName: 'redirect_url', output: true },
  { dboName: 'authenticator_app_config', columnName: 'auth_protocol', dataType: 'string', aliasName: 'auth_protocol', output: true },
  { dboName: 'authenticator_app_config', columnName: 'user_email', dataType: 'string', aliasName: 'user_email', output: true },
  { dboName: 'authenticator_app_config', columnName: 'tenant_id', dataType: 'string', aliasName: 'tenant_id', output: true },
  { dboName: 'authenticator_app_config', columnName: 'created_at', dataType: 'timestamp', aliasName: 'created_at', output: true },
  { dboName: 'authenticator_app_config', columnName: 'updated_at', dataType: 'timestamp', aliasName: 'updated_at', output: true }
];

// Authenticator App Config specific search filter - Show all configs
const authenticatorAppConfigSearchFilter = {
  conditionOperator: 0,
  filters: [] // Empty filters to show all configs
};

function mapDtoToModel(dto: AuthenticatorAppConfigDto): AuthenticatorAppConfigModel {
  return {
    config_id: dto.config_id,
    provider_id: dto.provider_id,
    client_id: dto.client_id,
    client_secret: dto.client_secret,
    idp_url: dto.idp_url,
    redirect_url: dto.redirect_url,
    auth_protocol: dto.auth_protocol,
    user_email: dto.user_email,
    tenant_id: dto.tenant_id,
    created_at: dto.created_at,
    updated_at: dto.updated_at,
  };
}

export async function fetchAuthenticatorAppConfigsFromApi(): Promise<AuthenticatorAppConfigModel[]> {
  // Create SQL query configuration using common utility
  const queryConfig = createSqlQueryConfig(
    'authenticator_app_config',
    'authenticator_app_config',
    authenticatorAppConfigColumns,
    authenticatorAppConfigSearchFilter
  );
  return executeQueryAndParse<AuthenticatorAppConfigModel>(queryConfig, 'authenticator_app_config', (records) => records.map((r: any) => mapDtoToModel(r as AuthenticatorAppConfigDto)), parseAndMapData);
}

function parseAndMapData(csvData: string[]): AuthenticatorAppConfigModel[] {
  // Parse CSV data using common utility
  const headerMapping = {
    config_id: 'config_id',
    provider_id: 'provider_id',
    client_id: 'client_id',
    client_secret: 'client_secret',
    idp_url: 'idp_url',
    redirect_url: 'redirect_url',
    auth_protocol: 'auth_protocol',
    user_email: 'user_email',
    tenant_id: 'tenant_id',
    created_at: 'created_at',
    updated_at: 'updated_at'
  };

  const dtos = parseCsvToDtos(csvData, headerMapping, (rowData: any) => ({
    config_id: String(rowData.config_id ?? ''),
    provider_id: String(rowData.provider_id ?? ''),
    client_id: String(rowData.client_id ?? ''),
    client_secret: String(rowData.client_secret ?? ''),
    idp_url: String(rowData.idp_url ?? ''),
    redirect_url: String(rowData.redirect_url ?? ''),
    auth_protocol: String(rowData.auth_protocol ?? ''),
    user_email: String(rowData.user_email ?? ''),
    tenant_id: rowData.tenant_id ? String(rowData.tenant_id) : undefined,
    created_at: String(rowData.created_at ?? ''),
    updated_at: String(rowData.updated_at ?? ''),
  } as AuthenticatorAppConfigDto));

  console.log('fetchAuthenticatorAppConfigsFromApi: parsed DTOs:', dtos);
  const models = dtos.map(mapDtoToModel);
  console.log('fetchAuthenticatorAppConfigsFromApi: mapped models:', models);
  return models;
}

