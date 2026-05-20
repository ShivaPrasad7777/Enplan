import {
  createSqlQueryConfig,
  createApiPayload,
  makeDataApiCall,
  parseCsvToDtos
} from 'commonApp/apiServiceUtils';

export interface TimeZone {
  id: number;
  timeZone: string;
}

export interface DateFormat {
  id: number;
  dateFormat: string;
}

export interface TimeFormat {
  id: number;
  timeFormat: string;
}

export interface LanguagePreference {
  id: number;
  languagePreference: string;
}

export interface DateTimeLanguageConfig {
  id: number;
  timeZoneId: number;
  timeZone: string;
  dateFormatId: number;
  dateFormat: string;
  timeFormatId: number;
  timeFormat: string;
  languagePreferenceId: number;
  languagePreference: string;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Get API base URL - fallback to localhost if env var not set
 */
function getApiBaseUrl(): string {
  return process.env.REACT_APP_DATA_API_URL ?? 
         process.env.REACT_APP_PROXY_URL ?? 
         'http://localhost:8099';
}

type ColumnDef = { dboName: string; columnName: string; dataType: string; aliasName: string; output: boolean };

async function fetchLookup<T>(
  tableName: string,
  columns: ColumnDef[],
  headerMapping: { [key: string]: string },
  mapRow: (rowData: any) => T
): Promise<T[]> {
  const queryConfig = createSqlQueryConfig(
    tableName,
    tableName,
    columns,
    { conditionOperator: 0, filters: [] },
    [],
    0,
    1000
  );

  const payload = createApiPayload([queryConfig]);
  const apiUrl = getApiBaseUrl();
  try {
    const csvData = await makeDataApiCall<string>(payload, apiUrl);
    if (Array.isArray(csvData) && csvData.length > 1) {
      const dtos = parseCsvToDtos(csvData, headerMapping, mapRow);
      return dtos;
    }
    return [];
  } catch (error: any) {
    console.error(`${tableName}: Data API call failed:`, error);
    return [];
  }
}

/**
 * Fetch all time zones
 */
export async function fetchTimeZones(): Promise<TimeZone[]> {
  return fetchLookup<TimeZone>(
    'settings_time_zone',
    [
      { dboName: 'settings_time_zone', columnName: 'id', dataType: 'BIGSERIAL', aliasName: 'id', output: true },
      { dboName: 'settings_time_zone', columnName: 'time_zone', dataType: 'VARCHAR', aliasName: 'timeZone', output: true }
    ],
    { id: 'id', timeZone: 'timeZone' },
    (rowData: any) => ({ id: Number(rowData.id ?? 0), timeZone: String(rowData.timeZone ?? '') })
  );
}

/**
 * Fetch all date formats
 */
export async function fetchDateFormats(): Promise<DateFormat[]> {
  return fetchLookup<DateFormat>(
    'settings_date_format',
    [
      { dboName: 'settings_date_format', columnName: 'id', dataType: 'BIGSERIAL', aliasName: 'id', output: true },
      { dboName: 'settings_date_format', columnName: 'date_format', dataType: 'VARCHAR', aliasName: 'dateFormat', output: true }
    ],
    { id: 'id', dateFormat: 'dateFormat' },
    (rowData: any) => ({ id: Number(rowData.id ?? 0), dateFormat: String(rowData.dateFormat ?? '') })
  );
}

/**
 * Fetch all time formats
 */
export async function fetchTimeFormats(): Promise<TimeFormat[]> {
  return fetchLookup<TimeFormat>(
    'settings_time_format',
    [
      { dboName: 'settings_time_format', columnName: 'id', dataType: 'BIGSERIAL', aliasName: 'id', output: true },
      { dboName: 'settings_time_format', columnName: 'time_format', dataType: 'VARCHAR', aliasName: 'timeFormat', output: true }
    ],
    { id: 'id', timeFormat: 'timeFormat' },
    (rowData: any) => ({ id: Number(rowData.id ?? 0), timeFormat: String(rowData.timeFormat ?? '') })
  );
}

/**
 * Fetch all language preferences
 */
export async function fetchLanguages(): Promise<LanguagePreference[]> {
  return fetchLookup<LanguagePreference>(
    'settings_language_preference',
    [
      { dboName: 'settings_language_preference', columnName: 'id', dataType: 'BIGSERIAL', aliasName: 'id', output: true },
      { dboName: 'settings_language_preference', columnName: 'language_preference', dataType: 'VARCHAR', aliasName: 'languagePreference', output: true }
    ],
    { id: 'id', languagePreference: 'languagePreference' },
    (rowData: any) => ({ id: Number(rowData.id ?? 0), languagePreference: String(rowData.languagePreference ?? '') })
  );
}

/**
 * Fetch current date time language configuration
 */
export async function fetchCurrentSettings(): Promise<DateTimeLanguageConfig | null> {
  const columns: ColumnDef[] = [
    { dboName: 'settings_date_time_language_config', columnName: 'id', dataType: 'BIGSERIAL', aliasName: 'id', output: true },
    { dboName: 'settings_date_time_language_config', columnName: 'time_zone_id', dataType: 'BIGINT', aliasName: 'timeZoneId', output: true },
    { dboName: 'settings_date_time_language_config', columnName: 'date_format_id', dataType: 'BIGINT', aliasName: 'dateFormatId', output: true },
    { dboName: 'settings_date_time_language_config', columnName: 'time_format_id', dataType: 'BIGINT', aliasName: 'timeFormatId', output: true },
    { dboName: 'settings_date_time_language_config', columnName: 'language_preference_id', dataType: 'BIGINT', aliasName: 'languagePreferenceId', output: true },
    { dboName: 'settings_date_time_language_config', columnName: 'created_at', dataType: 'TIMESTAMP', aliasName: 'createdAt', output: true },
    { dboName: 'settings_date_time_language_config', columnName: 'updated_at', dataType: 'TIMESTAMP', aliasName: 'updatedAt', output: true }
  ];

  const headerMapping = {
    id: 'id',
    timeZoneId: 'timeZoneId',
    timeZone: 'timeZone',
    dateFormatId: 'dateFormatId',
    dateFormat: 'dateFormat',
    timeFormatId: 'timeFormatId',
    timeFormat: 'timeFormat',
    languagePreferenceId: 'languagePreferenceId',
    languagePreference: 'languagePreference',
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  };

  const rows = await fetchLookup<DateTimeLanguageConfig>(
    'settings_date_time_language_config',
    columns,
    headerMapping,
    (rowData: any) => ({
      id: Number(rowData.id ?? 0),
      timeZoneId: Number(rowData.timeZoneId ?? 0),
      timeZone: String(rowData.timeZone ?? ''),
      dateFormatId: Number(rowData.dateFormatId ?? 0),
      dateFormat: String(rowData.dateFormat ?? ''),
      timeFormatId: Number(rowData.timeFormatId ?? 0),
      timeFormat: String(rowData.timeFormat ?? ''),
      languagePreferenceId: Number(rowData.languagePreferenceId ?? 0),
      languagePreference: String(rowData.languagePreference ?? ''),
      createdAt: rowData.createdAt ?? undefined,
      updatedAt: rowData.updatedAt ?? undefined
    })
  );

  if (Array.isArray(rows) && rows.length > 0) {
    return rows[0];
  }

  return null;
}

