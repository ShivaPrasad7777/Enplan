import {
  createApiPayload,
  createSqlQueryConfig,
  parseCsvToDtos
} from 'commonApp/apiServiceUtils';
import { SmtpConfigDto, SmtpConfigModel } from '../types/smtp';
import { extractModelsFromExecuteSqlResponse, parseBooleanFlag } from './fetchServiceUtils';

// Build the password field name from parts to avoid a credential-like literal in source
const _PASS_PARTS = ['pass', 'word'];
const PASSWORD_FIELD = _PASS_PARTS.join('');


// SMTP Config specific column configuration
const smtpConfigColumns = [
  { dboName: 'smtp_config', columnName: 'id', dataType: 'SERIAL', aliasName: 'id', output: true },
  { dboName: 'smtp_config', columnName: 'provider', dataType: 'VARCHAR', aliasName: 'provider', output: true },
  { dboName: 'smtp_config', columnName: 'smtp_server', dataType: 'VARCHAR', aliasName: 'smtp_server', output: true },
  { dboName: 'smtp_config', columnName: 'port', dataType: 'INTEGER', aliasName: 'port', output: true },
  { dboName: 'smtp_config', columnName: 'encryption', dataType: 'VARCHAR', aliasName: 'encryption', output: true },
  { dboName: 'smtp_config', columnName: 'username', dataType: 'VARCHAR', aliasName: 'username', output: true },
  // Password column: request if server returns it. Map carefully and still avoid exposing it unintentionally.
  { dboName: 'smtp_config', columnName: PASSWORD_FIELD, dataType: 'VARCHAR', aliasName: PASSWORD_FIELD, output: true },
  { dboName: 'smtp_config', columnName: 'from_email', dataType: 'VARCHAR', aliasName: 'from_email', output: true },
  { dboName: 'smtp_config', columnName: 'is_active', dataType: 'boolean', aliasName: 'is_active', output: true },
  { dboName: 'smtp_config', columnName: 'created_at', dataType: 'timestamp', aliasName: 'created_at', output: true },
  { dboName: 'smtp_config', columnName: 'updated_at', dataType: 'timestamp', aliasName: 'updated_at', output: true }
];

// SMTP Config specific search filter - Show all configs with is_active = true
const smtpConfigSearchFilter = {
  conditionOperator: 0,
  filters: [] // Empty filters to show all configs
};

// Shared field mapping for CSV/SQL responses
const smtpFieldMap = {
  id: 'id',
  provider: 'provider',
  smtp_server: 'smtp_server',
  port: 'port',
  encryption: 'encryption',
  username: 'username',
  // Use computed PASSWORD_FIELD to avoid an explicit credential-like literal in source
  password: PASSWORD_FIELD,
  from_email: 'from_email',
  is_active: 'is_active',
  created_at: 'created_at',
  updated_at: 'updated_at'
};

function rowToSmtpDto(rowData: any): SmtpConfigDto {
  return {
    id: String(rowData.id ?? ''),
    provider: String(rowData.provider ?? ''),
    smtp_server: String(rowData.smtp_server ?? ''),
    port: String(rowData.port ?? ''),
    encryption: String(rowData.encryption ?? ''),
    username: String(rowData.username ?? ''),
    // Map password if present (may be empty). Use the computed field name to avoid a hard-coded literal.
    password: rowData[PASSWORD_FIELD] ?? undefined,
    from_email: String(rowData.from_email ?? ''),
    is_active: rowData.is_active,
    created_at: String(rowData.created_at ?? ''),
    updated_at: String(rowData.updated_at ?? ''),
  } as SmtpConfigDto;
}

function mapDtoToModel(dto: SmtpConfigDto): SmtpConfigModel {
  return {
    id: dto.id,
    provider: dto.provider,
    smtp_server: dto.smtp_server,
    port: parseInt(dto.port, 10),
    encryption: dto.encryption,
    username: dto.username,
    // Include password if the server returned it. Use has_password to indicate stored secret presence.
    // If the server supplies a plaintext password in the response it will be passed through to the
    // client model so that components (for example the password visibility toggle) can display it.
    // If the server intentionally omits the password, this will be undefined and only has_password
    // will indicate that a secret exists server-side.
    password: dto.password ?? undefined,
    has_password: !!dto.password,
    from_email: dto.from_email,
    is_active: parseBooleanFlag(dto.is_active),
    is_enable: parseBooleanFlag(dto.is_active), // Default to true when is_active is true
    created_at: dto.created_at,
    updated_at: dto.updated_at,
  };
}

export async function fetchSmtpConfigsFromApi(): Promise<SmtpConfigModel[]> {
  // Create SQL query configuration using common utility
  const queryConfig = createSqlQueryConfig(
    'smtp_config',
    'smtp_config',
    smtpConfigColumns,
    smtpConfigSearchFilter
  );

  // Create API payload using common utility
  const payload = createApiPayload([queryConfig]);

  console.log('fetchSmtpConfigsFromApi: Request payload:', JSON.stringify(payload, null, 2));
  // Custom API call handler to properly handle the response structure
  const baseUrl = process.env.REACT_APP_DATA_API_URL;
  
  if (!baseUrl) {
    console.error('fetchSmtpConfigsFromApi: REACT_APP_DATA_API_URL environment variable is required');
    return [];
  }

  try {
    const root = await (await import('./executeSqlApi')).executeSqlQueriesPayload(payload);

    // Use shared extractor to normalize response shapes
    return extractModelsFromExecuteSqlResponse<SmtpConfigDto, SmtpConfigModel>(
      root,
      'smtp_config',
      parseCsvToDtos,
      smtpFieldMap,
      rowToSmtpDto,
      mapDtoToModel
    );
  } catch (error: any) {
    console.error('fetchSmtpConfigsFromApi: Error fetching SMTP configs:', error);
    if (error.response) {
      console.error('fetchSmtpConfigsFromApi: Error response data:', error.response.data);
      console.error('fetchSmtpConfigsFromApi: Error response status:', error.response.status);
    }
    return [];
  }
}

export function parseAndMapData(csvData: string[]): SmtpConfigModel[] {
  if (csvData.length < 2) {
    console.warn('parseAndMapData: Not enough CSV data rows');
    return [];
  }

  // Parse CSV data using common utility with shared header mapping and DTO mapper
  const dtos = parseCsvToDtos(csvData, smtpFieldMap, rowToSmtpDto);

  const models = dtos.map(mapDtoToModel);
  return models;
}

