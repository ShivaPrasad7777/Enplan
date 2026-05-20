import { 
  parseCsvToDtos, 
  createSqlQueryConfig
} from 'commonApp/apiServiceUtils';
import { executeQueryAndParse } from './fetchServiceHelper';

export interface TwoFactorAuthEmailDetailsDto {
  config_id: string;
  email_subject: string;
  email_body: string;
}

export interface TwoFactorAuthEmailDetailsModel {
  config_id: string;
  email_subject: string;
  email_body: string;
}

// Two Factor Auth Email Details specific column configuration
const twoFactorAuthEmailDetailsColumns = [
  { dboName: 'two_factor_auth_email_details', columnName: 'config_id', dataType: 'SERIAL', aliasName: 'config_id', output: true },
  { dboName: 'two_factor_auth_email_details', columnName: 'email_subject', dataType: 'string', aliasName: 'email_subject', output: true },
  { dboName: 'two_factor_auth_email_details', columnName: 'email_body', dataType: 'string', aliasName: 'email_body', output: true }
];

// Two Factor Auth Email Details specific search filter - Show all email details
const twoFactorAuthEmailDetailsSearchFilter = {
  conditionOperator: 0,
  filters: [] // Empty filters to show all email details
};

function mapDtoToModel(dto: TwoFactorAuthEmailDetailsDto): TwoFactorAuthEmailDetailsModel {
  return {
    config_id: dto.config_id,
    email_subject: dto.email_subject,
    email_body: dto.email_body,
  };
}

function mapRecordsToModels(records: any[]): TwoFactorAuthEmailDetailsModel[] {
  const models = records.map((record: any) => mapDtoToModel(record as TwoFactorAuthEmailDetailsDto));
  console.log('fetchTwoFactorAuthEmailDetailsFromApi: Mapped models from records:', models);
  return models;
}

// Response-shape parsing is handled by `executeQueryAndParse` in fetchServiceHelper.

export async function fetchTwoFactorAuthEmailDetailsFromApi(): Promise<TwoFactorAuthEmailDetailsModel[]> {
  // Create SQL query configuration using common utility
  const queryConfig = createSqlQueryConfig(
    'two_factor_auth_email_details',
    'two_factor_auth_email_details',
    twoFactorAuthEmailDetailsColumns,
    twoFactorAuthEmailDetailsSearchFilter
  );
  return executeQueryAndParse<TwoFactorAuthEmailDetailsModel>(queryConfig, 'two_factor_auth_email_details', mapRecordsToModels, parseAndMapData);
}

function parseAndMapData(csvData: string[]): TwoFactorAuthEmailDetailsModel[] {
  // Parse CSV data using common utility
  const headerMapping = {
    config_id: 'config_id',
    email_subject: 'email_subject',
    email_body: 'email_body'
  };

  const dtos = parseCsvToDtos(csvData, headerMapping, (rowData: any) => ({
    config_id: String(rowData.config_id ?? ''),
    email_subject: String(rowData.email_subject ?? ''),
    email_body: String(rowData.email_body ?? ''),
  } as TwoFactorAuthEmailDetailsDto));

  console.log('fetchTwoFactorAuthEmailDetailsFromApi: parsed DTOs:', dtos);
  const models = dtos.map(mapDtoToModel);
  console.log('fetchTwoFactorAuthEmailDetailsFromApi: mapped models:', models);
  return models;
}

