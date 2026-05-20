import { parseCsvToDtos, createSqlQueryConfig } from 'commonApp/apiServiceUtils';
import { executeQueryAndParse } from './fetchServiceHelper';
import { makeRowMapper } from './fetchHelpers';

export interface WhatsappGatewayCredentialsDto {
  id: string;
  gateway_name: string;
  account_sid: string;
  auth_token: string;
  phone_number: string;
  is_active: string;
  created_at: string;
  updated_at: string;
}

export interface WhatsappGatewayCredentialsModel {
  id: string;
  gateway_name: string;
  account_sid: string;
  auth_token: string;
  phone_number: string;
  is_active: string;
  created_at: string;
  updated_at: string;
}

const whatsappGatewayCredentialsColumns = [
  { dboName: 'whatsapp_gateway_credentials', columnName: 'id', dataType: 'SERIAL', aliasName: 'id', output: true },
  { dboName: 'whatsapp_gateway_credentials', columnName: 'gateway_name', dataType: 'string', aliasName: 'gateway_name', output: true },
  { dboName: 'whatsapp_gateway_credentials', columnName: 'account_sid', dataType: 'string', aliasName: 'account_sid', output: true },
  { dboName: 'whatsapp_gateway_credentials', columnName: 'auth_token', dataType: 'string', aliasName: 'auth_token', output: true },
  { dboName: 'whatsapp_gateway_credentials', columnName: 'phone_number', dataType: 'string', aliasName: 'phone_number', output: true },
  { dboName: 'whatsapp_gateway_credentials', columnName: 'is_active', dataType: 'boolean', aliasName: 'is_active', output: true },
  { dboName: 'whatsapp_gateway_credentials', columnName: 'created_at', dataType: 'timestamp', aliasName: 'created_at', output: true },
  { dboName: 'whatsapp_gateway_credentials', columnName: 'updated_at', dataType: 'timestamp', aliasName: 'updated_at', output: true }
];

const whatsappGatewayCredentialsSearchFilter = {
  conditionOperator: 0,
  filters: []
};

function mapDtoToModel(dto: WhatsappGatewayCredentialsDto): WhatsappGatewayCredentialsModel {
  return {
    id: dto.id,
    gateway_name: dto.gateway_name,
    account_sid: dto.account_sid,
    auth_token: dto.auth_token,
    phone_number: dto.phone_number,
    is_active: dto.is_active,
    created_at: dto.created_at,
    updated_at: dto.updated_at,
  };
}

function mapRecordsToModels(records: any[]): WhatsappGatewayCredentialsModel[] {
  const models = records.map((record: any) => mapDtoToModel(record as WhatsappGatewayCredentialsDto));
  return models;
}

export async function fetchWhatsappGatewayCredentialsFromApi(): Promise<WhatsappGatewayCredentialsModel[]> {
  const queryConfig = createSqlQueryConfig(
    'whatsapp_gateway_credentials',
    'whatsapp_gateway_credentials',
    whatsappGatewayCredentialsColumns,
    whatsappGatewayCredentialsSearchFilter
  );
  return executeQueryAndParse<WhatsappGatewayCredentialsModel>(queryConfig, 'whatsapp_gateway_credentials', mapRecordsToModels, parseAndMapData);
}

function parseAndMapData(csvData: string[]): WhatsappGatewayCredentialsModel[] {
  const headerMapping = {
    id: 'id',
    gateway_name: 'gateway_name',
    account_sid: 'account_sid',
    auth_token: 'auth_token',
    phone_number: 'phone_number',
    is_active: 'is_active',
    created_at: 'created_at',
    updated_at: 'updated_at'
  };

  const dtos = parseCsvToDtos(csvData, headerMapping, makeRowMapper<WhatsappGatewayCredentialsDto>([
    'id','gateway_name','account_sid','auth_token','phone_number','is_active','created_at','updated_at'
  ], {
    is_active: (v: any) => String(v),
    created_at: (v: any) => (v == null ? '' : String(v)),
    updated_at: (v: any) => (v == null ? '' : String(v)),
  }));

  const models = dtos.map(mapDtoToModel);
  return models;
}
