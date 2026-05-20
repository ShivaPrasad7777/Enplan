import { 
  parseCsvToDtos, 
  createSqlQueryConfig
} from 'commonApp/apiServiceUtils';
import { executeQueryAndParse } from './fetchServiceHelper';

export interface EmailGatewayCredentialsDto {
  id: string;
  gateway_name: string;
  client_id: string;
  idp_url: string;
  api_token: string;
  from_email: string;
  is_active: string;
  created_at: string;
  updated_at: string;
}

export interface EmailGatewayCredentialsModel {
  id: string;
  gateway_name: string;
  client_id: string;
  idp_url: string;
  api_token: string;
  from_email: string;
  is_active: string;
  created_at: string;
  updated_at: string;
}

// Email Gateway Credentials specific column configuration
const emailGatewayCredentialsColumns = [
  { dboName: 'email_gateway_credentials', columnName: 'id', dataType: 'SERIAL', aliasName: 'id', output: true },
  { dboName: 'email_gateway_credentials', columnName: 'gateway_name', dataType: 'string', aliasName: 'gateway_name', output: true },
  { dboName: 'email_gateway_credentials', columnName: 'client_id', dataType: 'string', aliasName: 'client_id', output: true },
  { dboName: 'email_gateway_credentials', columnName: 'idp_url', dataType: 'string', aliasName: 'idp_url', output: true },
  { dboName: 'email_gateway_credentials', columnName: 'api_token', dataType: 'string', aliasName: 'api_token', output: true },
  { dboName: 'email_gateway_credentials', columnName: 'from_email', dataType: 'string', aliasName: 'from_email', output: true },
  { dboName: 'email_gateway_credentials', columnName: 'is_active', dataType: 'boolean', aliasName: 'is_active', output: true },
  { dboName: 'email_gateway_credentials', columnName: 'created_at', dataType: 'timestamp', aliasName: 'created_at', output: true },
  { dboName: 'email_gateway_credentials', columnName: 'updated_at', dataType: 'timestamp', aliasName: 'updated_at', output: true }
];

// Email Gateway Credentials specific search filter - Show all credentials
const emailGatewayCredentialsSearchFilter = {
  conditionOperator: 0,
  filters: [] // Empty filters to show all credentials
};

function mapDtoToModel(dto: EmailGatewayCredentialsDto): EmailGatewayCredentialsModel {
  return {
    id: dto.id,
    gateway_name: dto.gateway_name,
    client_id: dto.client_id,
    idp_url: dto.idp_url,
    api_token: dto.api_token,
    from_email: dto.from_email,
    is_active: dto.is_active,
    created_at: dto.created_at,
    updated_at: dto.updated_at,
  };
}

export async function fetchEmailGatewayCredentialsFromApi(): Promise<EmailGatewayCredentialsModel[]> {
  // Create SQL query configuration using common utility
  const queryConfig = createSqlQueryConfig(
    'email_gateway_credentials',
    'email_gateway_credentials',
    emailGatewayCredentialsColumns,
    emailGatewayCredentialsSearchFilter
  );
  return executeQueryAndParse<EmailGatewayCredentialsModel>(queryConfig, 'email_gateway_credentials', (records) => records.map((r: any) => mapDtoToModel(r as EmailGatewayCredentialsDto)), parseAndMapData);
}

function parseAndMapData(csvData: string[]): EmailGatewayCredentialsModel[] {
  // Parse CSV data using common utility
  const headerMapping = {
    id: 'id',
    gateway_name: 'gateway_name',
    client_id: 'client_id',
    idp_url: 'idp_url',
    api_token: 'api_token',
    from_email: 'from_email',
    is_active: 'is_active',
    created_at: 'created_at',
    updated_at: 'updated_at'
  };

  const dtos = parseCsvToDtos(csvData, headerMapping, (rowData: any) => ({
    id: String(rowData.id ?? ''),
    gateway_name: String(rowData.gateway_name ?? ''),
    client_id: String(rowData.client_id ?? ''),
    idp_url: String(rowData.idp_url ?? ''),
    api_token: String(rowData.api_token ?? ''),
    from_email: String(rowData.from_email ?? ''),
    is_active: String(rowData.is_active ?? ''),
    created_at: String(rowData.created_at ?? ''),
    updated_at: String(rowData.updated_at ?? ''),
  } as EmailGatewayCredentialsDto));

  console.log('fetchEmailGatewayCredentialsFromApi: parsed DTOs:', dtos);
  const models = dtos.map(mapDtoToModel);
  console.log('fetchEmailGatewayCredentialsFromApi: mapped models:', models);
  return models;
}



