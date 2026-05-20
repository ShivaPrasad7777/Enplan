import { 
  parseCsvToDtos, 
  createSqlQueryConfig, 
  createApiPayload
} from 'commonApp/apiServiceUtils';
import { extractModelsFromExecuteSqlResponse } from './fetchServiceUtils';

export interface NotificationTypeDto {
  id: string;
  notification_type: string;
  description?: string;
  is_active: boolean;
  is_enable: boolean;
}

export interface NotificationTypeModel {
  id: string;
  notification_type: string;
  description?: string;
  is_active: boolean;
  is_enable: boolean;
}

// Notification Type specific column configuration
const notificationTypeColumns = [
  { dboName: 'notification_type', columnName: 'id', dataType: 'SERIAL', aliasName: 'id', output: true },
  { dboName: 'notification_type', columnName: 'notification_type', dataType: 'VARCHAR', aliasName: 'notification_type', output: true },
  { dboName: 'notification_type', columnName: 'description', dataType: 'VARCHAR', aliasName: 'description', output: true },
  { dboName: 'notification_type', columnName: 'is_active', dataType: 'boolean', aliasName: 'is_active', output: true },
  { dboName: 'notification_type', columnName: 'is_enable', dataType: 'boolean', aliasName: 'is_enable', output: true }
];

// Notification Type specific search filter - Show all notification types
const notificationTypeSearchFilter = {
  conditionOperator: 0,
  filters: [] // Empty filters to show all notification types
};

function mapDtoToModel(dto: NotificationTypeDto): NotificationTypeModel {
  return {
    id: dto.id,
    notification_type: dto.notification_type,
    description: dto.description,
    is_active: dto.is_active,
    is_enable: dto.is_enable,
  };
}

function parseBoolValue(v: any): boolean {
  if (typeof v === 'boolean') return v;
  if (typeof v === 'string') {
    const tv = v.trim().toLowerCase();
    return tv === 'true' || tv === 't' || tv === '1';
  }
  if (typeof v === 'number') return v === 1;
  return false;
}

export async function fetchNotificationTypesFromApi(): Promise<NotificationTypeModel[]> {
  // Create SQL query configuration using common utility
  const queryConfig = createSqlQueryConfig(
    'notification_type',
    'notification_type',
    notificationTypeColumns,
    notificationTypeSearchFilter
  );

  // Create API payload using common utility
  const payload = createApiPayload([queryConfig]);

  console.log('fetchNotificationTypesFromApi: Request payload:', JSON.stringify(payload, null, 2));

  // Custom API call handler to properly handle the response structure
  const baseUrl = process.env.REACT_APP_DATA_API_URL;
  
  if (!baseUrl) {
    console.error('fetchNotificationTypesFromApi: REACT_APP_DATA_API_URL environment variable is required');
    return [];
  }

  try {
      const root = await (await import('./executeSqlApi')).executeSqlQueriesPayload(payload);

      console.log('fetchNotificationTypesFromApi: Full API response:', JSON.stringify(root, null, 2));

      return extractModelsFromExecuteSqlResponse<NotificationTypeDto, NotificationTypeModel>(
        root,
      'notification_type',
      parseCsvToDtos,
      {
        id: 'id',
        notification_type: 'notification_type',
        description: 'description',
        is_active: 'is_active',
        is_enable: 'is_enable'
      },
      (rowData: any) => {
        return {
          id: String(rowData.id ?? ''),
          notification_type: String(rowData.notification_type ?? ''),
          description: rowData.description ?? undefined,
          is_active: parseBoolValue(rowData.is_active),
          is_enable: parseBoolValue(rowData.is_enable),
        } as NotificationTypeDto;
      },
      mapDtoToModel
    );
  } catch (error) {
    console.error('fetchNotificationTypesFromApi: API call failed:', error);
    return [];
  }
}

// Fetch a single notification type by id
export async function fetchNotificationTypeById(id: string): Promise<NotificationTypeModel | null> {
  if (!id) return null;

  // Create search filter for specific notification_type id
  const notificationTypeSearchFilterById = {
    conditionOperator: 0,
    filters: [
      {
        propertyName: 'id',
        value: id
      }
    ]
  };

  // Create SQL query configuration using common utility
  const queryConfig = createSqlQueryConfig(
    'notification_type',
    'notification_type',
    notificationTypeColumns,
    notificationTypeSearchFilterById,
    [] // no order required for single row
  );

  const payload = createApiPayload([queryConfig]);

    try {
    const root = await (await import('./executeSqlApi')).executeSqlQueriesPayload(payload);

    const models = extractModelsFromExecuteSqlResponse<NotificationTypeDto, NotificationTypeModel>(
      root,
      'notification_type',
      parseCsvToDtos,
      {
        id: 'id',
        notification_type: 'notification_type',
        description: 'description',
        is_active: 'is_active',
        is_enable: 'is_enable'
      },
      (rowData: any) => {
        return {
          id: String(rowData.id ?? ''),
          notification_type: String(rowData.notification_type ?? ''),
          description: rowData.description ?? undefined,
          is_active: parseBoolValue(rowData.is_active),
          is_enable: parseBoolValue(rowData.is_enable),
        } as NotificationTypeDto;
      },
      mapDtoToModel
    );

    if (models && models.length > 0) return models[0];
    return null;
  } catch (error) {
    console.error('fetchNotificationTypeById: API call failed:', error);
    return null;
  }
}

