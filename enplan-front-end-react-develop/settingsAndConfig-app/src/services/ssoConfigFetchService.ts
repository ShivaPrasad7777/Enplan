import { 
  parseCsvToDtos, 
  createSqlQueryConfig
} from 'commonApp/apiServiceUtils';
import { executeQueryAndParse } from './fetchServiceHelper';

export interface SsoConfigDto {
  config_id: string;
  provider_id: string;
  client_id: string;
  client_secret: string;
  idp_url: string;
  certificate: string;
  redirect_url: string;
  tenant_id: string;
  auth_protocol: string;
  created_at: string;
  updated_at: string;
}

export interface SsoConfigModel {
  config_id: string;
  provider_id: string;
  client_id: string;
  client_secret: string;
  idp_url: string;
  certificate: string;
  redirect_url: string;
  tenant_id: string;
  auth_protocol: string;
  created_at: string;
  updated_at: string;
}

// SSO Config specific column configuration
const ssoConfigColumns = [
  { dboName: 'sso_config', columnName: 'config_id', dataType: 'SERIAL', aliasName: 'config_id', output: true },
  { dboName: 'sso_config', columnName: 'provider_id', dataType: 'string', aliasName: 'provider_id', output: true },
  { dboName: 'sso_config', columnName: 'client_id', dataType: 'string', aliasName: 'client_id', output: true },
  { dboName: 'sso_config', columnName: 'client_secret', dataType: 'string', aliasName: 'client_secret', output: true },
  { dboName: 'sso_config', columnName: 'idp_url', dataType: 'string', aliasName: 'idp_url', output: true },
  { dboName: 'sso_config', columnName: 'certificate', dataType: 'string', aliasName: 'certificate', output: true },
  { dboName: 'sso_config', columnName: 'redirect_url', dataType: 'string', aliasName: 'redirect_url', output: true },
  { dboName: 'sso_config', columnName: 'tenant_id', dataType: 'string', aliasName: 'tenant_id', output: true },
  { dboName: 'sso_config', columnName: 'auth_protocol', dataType: 'string', aliasName: 'auth_protocol', output: true },
  { dboName: 'sso_config', columnName: 'created_at', dataType: 'timestamp', aliasName: 'created_at', output: true },
  { dboName: 'sso_config', columnName: 'updated_at', dataType: 'timestamp', aliasName: 'updated_at', output: true }
];

// SSO Config specific search filter - Show all configs
const ssoConfigSearchFilter = {
  conditionOperator: 0,
  filters: [] // Empty filters to show all configs
};

function mapDtoToModel(dto: SsoConfigDto): SsoConfigModel {
  return {
    config_id: dto.config_id,
    provider_id: dto.provider_id,
    client_id: dto.client_id,
    client_secret: dto.client_secret,
    idp_url: dto.idp_url,
    certificate: dto.certificate,
    redirect_url: dto.redirect_url,
    tenant_id: dto.tenant_id,
    auth_protocol: dto.auth_protocol,
    created_at: dto.created_at,
    updated_at: dto.updated_at,
  };
}

function mapRecordsToModels(records: any[]): SsoConfigModel[] {
  const models = records.map((record: any) => mapDtoToModel(record as SsoConfigDto));
  console.log('fetchSsoConfigsFromApi: Mapped models from records:', models);
  return models;
}

// Response-shape parsing is handled by `executeQueryAndParse` in fetchServiceHelper.

export async function fetchSsoConfigsFromApi(): Promise<SsoConfigModel[]> {
  // Create SQL query configuration using common utility
  const queryConfig = createSqlQueryConfig(
    'sso_config',
    'sso_config',
    ssoConfigColumns,
    ssoConfigSearchFilter
  );
  return executeQueryAndParse<SsoConfigModel>(queryConfig, 'sso_config', mapRecordsToModels, parseAndMapData);
}

function parseAndMapData(csvData: string[]): SsoConfigModel[] {
  // Parse CSV data using common utility
  const headerMapping = {
    config_id: 'config_id',
    provider_id: 'provider_id',
    client_id: 'client_id',
    client_secret: 'client_secret',
    idp_url: 'idp_url',
    certificate: 'certificate',
    redirect_url: 'redirect_url',
    tenant_id: 'tenant_id',
    auth_protocol: 'auth_protocol',
    created_at: 'created_at',
    updated_at: 'updated_at'
  };

  const dtos = parseCsvToDtos(csvData, headerMapping, (rowData: any) => ({
    config_id: String(rowData.config_id ?? ''),
    provider_id: String(rowData.provider_id ?? ''),
    client_id: String(rowData.client_id ?? ''),
    client_secret: String(rowData.client_secret ?? ''),
    idp_url: String(rowData.idp_url ?? ''),
    certificate: String(rowData.certificate ?? ''),
    redirect_url: String(rowData.redirect_url ?? ''),
    tenant_id: String(rowData.tenant_id ?? ''),
    auth_protocol: String(rowData.auth_protocol ?? ''),
    created_at: String(rowData.created_at ?? ''),
    updated_at: String(rowData.updated_at ?? ''),
  } as SsoConfigDto));

  console.log('fetchSsoConfigsFromApi: parsed DTOs:', dtos);
  const models = dtos.map(mapDtoToModel);
  console.log('fetchSsoConfigsFromApi: mapped models:', models);
  return models;
}

