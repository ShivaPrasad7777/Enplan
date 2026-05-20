import { parseCsvToDtos, createSqlQueryConfig } from 'commonApp/apiServiceUtils';
import { executeQueryAndParse } from './fetchServiceHelper';
import { makeRowMapper } from './fetchHelpers';

export interface SmsGatewayCredentialsDto {
  id: string;
  gateway_name: string;
  account_sid: string;
  auth_token: string;
  phone_number: string;
  api_key: string;
  api_secret: string;
  brand_name: string;
  sender_id: string;
  is_active: string;
  created_at: string;
  updated_at: string;
}

export interface SmsGatewayCredentialsModel {
  id: string;
  gateway_name: string;
  account_sid: string;
  auth_token: string;
  phone_number: string;
  api_key: string;
  api_secret: string;
  brand_name: string;
  sender_id: string;
  is_active: string;
  created_at: string;
  updated_at: string;
}

// SMS Gateway Credentials specific column configuration
const smsGatewayCredentialsColumns = [
  { dboName: 'sms_gateway_credentials', columnName: 'id', dataType: 'SERIAL', aliasName: 'id', output: true },
  { dboName: 'sms_gateway_credentials', columnName: 'gateway_name', dataType: 'string', aliasName: 'gateway_name', output: true },
  { dboName: 'sms_gateway_credentials', columnName: 'account_sid', dataType: 'string', aliasName: 'account_sid', output: true },
  { dboName: 'sms_gateway_credentials', columnName: 'auth_token', dataType: 'string', aliasName: 'auth_token', output: true },
  { dboName: 'sms_gateway_credentials', columnName: 'phone_number', dataType: 'string', aliasName: 'phone_number', output: true },
  { dboName: 'sms_gateway_credentials', columnName: 'api_key', dataType: 'string', aliasName: 'api_key', output: true },
  { dboName: 'sms_gateway_credentials', columnName: 'api_secret', dataType: 'string', aliasName: 'api_secret', output: true },
  { dboName: 'sms_gateway_credentials', columnName: 'brand_name', dataType: 'string', aliasName: 'brand_name', output: true },
  { dboName: 'sms_gateway_credentials', columnName: 'sender_id', dataType: 'string', aliasName: 'sender_id', output: true },
  { dboName: 'sms_gateway_credentials', columnName: 'is_active', dataType: 'boolean', aliasName: 'is_active', output: true },
  { dboName: 'sms_gateway_credentials', columnName: 'created_at', dataType: 'timestamp', aliasName: 'created_at', output: true },
  { dboName: 'sms_gateway_credentials', columnName: 'updated_at', dataType: 'timestamp', aliasName: 'updated_at', output: true }
];

// SMS Gateway Credentials specific search filter - Show all credentials
const smsGatewayCredentialsSearchFilter = {
  conditionOperator: 0,
  filters: [] // Empty filters to show all credentials
};

function mapDtoToModel(dto: SmsGatewayCredentialsDto): SmsGatewayCredentialsModel {
  return {
    id: dto.id,
    gateway_name: dto.gateway_name,
    account_sid: dto.account_sid,
    auth_token: dto.auth_token,
    phone_number: dto.phone_number,
    api_key: dto.api_key,
    api_secret: dto.api_secret,
    brand_name: dto.brand_name,
    sender_id: dto.sender_id,
    is_active: dto.is_active,
    created_at: dto.created_at,
    updated_at: dto.updated_at,
  };
}

function mapRecordsToModels(records: any[]): SmsGatewayCredentialsModel[] {
  const models = records.map((record: any) => mapDtoToModel(record as SmsGatewayCredentialsDto));
  console.log('fetchSmsGatewayCredentialsFromApi: Mapped models from records:', models);
  return models;
}

// Response-shape parsing is handled by `executeQueryAndParse` in fetchServiceHelper.

export async function fetchSmsGatewayCredentialsFromApi(): Promise<SmsGatewayCredentialsModel[]> {
  const queryConfig = createSqlQueryConfig(
    'sms_gateway_credentials',
    'sms_gateway_credentials',
    smsGatewayCredentialsColumns,
    smsGatewayCredentialsSearchFilter
  );
  return executeQueryAndParse<SmsGatewayCredentialsModel>(queryConfig, 'sms_gateway_credentials', mapRecordsToModels, parseAndMapData);
}

function parseAndMapData(csvData: string[]): SmsGatewayCredentialsModel[] {
  const headerMapping = {
    id: 'id',
    gateway_name: 'gateway_name',
    account_sid: 'account_sid',
    auth_token: 'auth_token',
    phone_number: 'phone_number',
    api_key: 'api_key',
    api_secret: 'api_secret',
    brand_name: 'brand_name',
    sender_id: 'sender_id',
    is_active: 'is_active',
    created_at: 'created_at',
    updated_at: 'updated_at'
  };

  const dtos = parseCsvToDtos(csvData, headerMapping, makeRowMapper<SmsGatewayCredentialsDto>([
    'id','gateway_name','account_sid','auth_token','phone_number','api_key','api_secret','brand_name','sender_id','is_active','created_at','updated_at'
  ], {
    brand_name: (v: any) => (v == null ? undefined : String(v)),
    is_active: (v: any) => String(v),
    created_at: (v: any) => (v == null ? '' : String(v)),
    updated_at: (v: any) => (v == null ? '' : String(v)),
  }));

  console.log('fetchSmsGatewayCredentialsFromApi: parsed DTOs:', dtos);
  const models = dtos.map(mapDtoToModel);
  console.log('fetchSmsGatewayCredentialsFromApi: mapped models:', models);
  return models;
}



