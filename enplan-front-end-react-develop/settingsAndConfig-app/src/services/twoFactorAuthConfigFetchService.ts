import { 
  parseCsvToDtos, 
  createSqlQueryConfig
} from 'commonApp/apiServiceUtils';
import { executeQueryAndParse } from './fetchServiceHelper';

export interface TwoFactorAuthConfigDto {
  id: string;
  authentication_method: string;
  retry_limit: string;
  otp_expiry_time: string;
}

export interface TwoFactorAuthConfigModel {
  id: string;
  authentication_method: string;
  retry_limit: string;
  otp_expiry_time: string;
}

// Two Factor Auth Config specific column configuration
const twoFactorAuthConfigColumns = [
  { dboName: 'two_factor_auth_config', columnName: 'id', dataType: 'SERIAL', aliasName: 'id', output: true },
  { dboName: 'two_factor_auth_config', columnName: 'authentication_method', dataType: 'string', aliasName: 'authentication_method', output: true },
  { dboName: 'two_factor_auth_config', columnName: 'retry_limit', dataType: 'integer', aliasName: 'retry_limit', output: true },
  { dboName: 'two_factor_auth_config', columnName: 'otp_expiry_time', dataType: 'integer', aliasName: 'otp_expiry_time', output: true }
];

// Two Factor Auth Config specific search filter - Show all configs
const twoFactorAuthConfigSearchFilter = {
  conditionOperator: 0,
  filters: [] // Empty filters to show all configs
};

function mapDtoToModel(dto: TwoFactorAuthConfigDto): TwoFactorAuthConfigModel {
  return {
    id: dto.id,
    authentication_method: dto.authentication_method,
    retry_limit: dto.retry_limit,
    otp_expiry_time: dto.otp_expiry_time,
  };
}

function mapRecordsToModels(records: any[]): TwoFactorAuthConfigModel[] {
  const models = records.map((record: any) => mapDtoToModel(record as TwoFactorAuthConfigDto));
  console.log('fetchTwoFactorAuthConfigsFromApi: Mapped models from records:', models);
  return models;
}

// Response-shape parsing is handled by `executeQueryAndParse` in fetchServiceHelper.

export async function fetchTwoFactorAuthConfigsFromApi(): Promise<TwoFactorAuthConfigModel[]> {
  // Create SQL query configuration using common utility
  const queryConfig = createSqlQueryConfig(
    'two_factor_auth_config',
    'two_factor_auth_config',
    twoFactorAuthConfigColumns,
    twoFactorAuthConfigSearchFilter
  );
  return executeQueryAndParse<TwoFactorAuthConfigModel>(queryConfig, 'two_factor_auth_config', mapRecordsToModels, parseAndMapData);
}

function parseAndMapData(csvData: string[]): TwoFactorAuthConfigModel[] {
  // Parse CSV data using common utility
  const headerMapping = {
    id: 'id',
    authentication_method: 'authentication_method',
    retry_limit: 'retry_limit',
    otp_expiry_time: 'otp_expiry_time'
  };

  const dtos = parseCsvToDtos(csvData, headerMapping, (rowData: any) => ({
    id: String(rowData.id ?? ''),
    authentication_method: String(rowData.authentication_method ?? ''),
    retry_limit: String(rowData.retry_limit ?? ''),
    otp_expiry_time: String(rowData.otp_expiry_time ?? ''),
  } as TwoFactorAuthConfigDto));

  console.log('fetchTwoFactorAuthConfigsFromApi: parsed DTOs:', dtos);
  const models = dtos.map(mapDtoToModel);
  console.log('fetchTwoFactorAuthConfigsFromApi: mapped models:', models);
  return models;
}



