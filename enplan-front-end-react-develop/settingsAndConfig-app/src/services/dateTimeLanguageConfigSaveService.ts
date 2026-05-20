import {
  createSaveApiBody,
  makeSaveApiCall,
  addTimestampField
} from './serviceUtils';

export type OperationType = 'n' | 'u' | 'd'; // new, update, delete

export interface DateTimeLanguageConfigDto {
  id?: number; // Optional ID for update operations
  timeZoneId: number;
  dateFormatId: number;
  timeFormatId: number;
  languagePreferenceId: number;
}

/**
 * Build CSV for date time language configuration
 */
export function buildDateTimeLanguageConfigCsv(
  config: DateTimeLanguageConfigDto,
  op: OperationType = 'n'
): { headers: string; row: string } {
  // Build initial columns with operation and ID (using 'id' as unique column name)
  const columns: Array<{ name: string; include: boolean; value: string }> = [
    { name: '_ops', include: true, value: op },
  ];

  // Add ID column based on operation
  if (op === 'u' || op === 'd') {
    if (!config.id) {
      throw new Error('id is required for update/delete operations');
    }
    columns.push({ name: 'id', include: true, value: String(config.id) });
  } else {
    columns.push({ name: 'id', include: true, value: '' }); // Empty for new records
  }

  // Add required fields
  columns.push({ name: 'time_zone_id', include: true, value: String(config.timeZoneId) });
  columns.push({ name: 'date_format_id', include: true, value: String(config.dateFormatId) });
  columns.push({ name: 'time_format_id', include: true, value: String(config.timeFormatId) });
  columns.push({ name: 'language_preference_id', include: true, value: String(config.languagePreferenceId) });

  // Add timestamp fields based on operation
  if (op === 'n') {
    addTimestampField(columns, 'created_at');
  }
  if (op === 'u' || op === 'n') {
    addTimestampField(columns, 'updated_at');
  }

  const headers = columns.filter(c => c.include).map(c => c.name).join('|');
  const row = columns.filter(c => c.include).map(c => c.value).join('|');

  return { headers, row };
}

/**
 * Save or update date time language configuration
 */
export async function saveDateTimeLanguageConfig(
  config: DateTimeLanguageConfigDto
): Promise<{ success: boolean; message: string; data?: any }> {
  // Determine operation type based on presence of id
  const op: OperationType = config.id ? 'u' : 'n';

  // Build CSV payload using the same pattern as user management
  const { headers, row } = buildDateTimeLanguageConfigCsv(config, op);

  // Use correct table name from schema
  const body = createSaveApiBody(headers, row, 'settings_date_time_language_config', 'id');

  try {
    // Use makeSaveApiCall utility (same as user management)
    const responseData = await makeSaveApiCall(body, 'Save DateTime Language Config');

    return {
      success: true,
      message: responseData?.message || 'Configuration saved successfully',
      data: responseData?.data
    };
  } catch (error: any) {
    let errorMessage = 'Error saving configuration.';

    if (error?.message) {
      errorMessage = error.message;
    } else if (error?.response?.data) {
      if (typeof error.response.data === 'string') {
        errorMessage = error.response.data;
      } else if (error.response.data.message) {
        errorMessage = error.response.data.message;
      } else if (error.response.data.error) {
        errorMessage = error.response.data.error;
      }
    }

    console.error('saveDateTimeLanguageConfig: Save API call failed:', error);

    return {
      success: false,
      message: errorMessage
    };
  }
}

