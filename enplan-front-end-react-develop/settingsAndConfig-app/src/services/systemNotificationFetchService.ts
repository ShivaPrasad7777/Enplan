import { parseCsvToDtos, createSqlQueryConfig } from 'commonApp/apiServiceUtils';
import { executeQueryAndParse } from './fetchServiceHelper';

export interface SystemNotificationDto {
  id: string;
  frequency_option: string;
  enable_push_notification: string;
  time_of_delivery: string;
  days_of_delivery: string;
  is_active: string;
  created_at: string;
  updated_at: string;
}

export interface SystemNotificationModel {
  id: string;
  frequency: string;
  enablePush: boolean;
  timeOfDelivery: string;
  daysOfDelivery: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const systemNotificationColumns = [
  { dboName: 'system_notification_settings', columnName: 'id', dataType: 'SERIAL', aliasName: 'id', output: true },
  { dboName: 'system_notification_settings', columnName: 'frequency_option', dataType: 'string', aliasName: 'frequency_option', output: true },
  { dboName: 'system_notification_settings', columnName: 'enable_push_notification', dataType: 'boolean', aliasName: 'enable_push_notification', output: true },
  { dboName: 'system_notification_settings', columnName: 'time_of_delivery', dataType: 'string', aliasName: 'time_of_delivery', output: true },
  { dboName: 'system_notification_settings', columnName: 'days_of_delivery', dataType: 'json', aliasName: 'days_of_delivery', output: true },
  { dboName: 'system_notification_settings', columnName: 'is_active', dataType: 'boolean', aliasName: 'is_active', output: true },
  { dboName: 'system_notification_settings', columnName: 'created_at', dataType: 'timestamp', aliasName: 'created_at', output: true },
  { dboName: 'system_notification_settings', columnName: 'updated_at', dataType: 'timestamp', aliasName: 'updated_at', output: true },
];

const systemNotificationSearchFilter = {
  conditionOperator: 0,
  filters: []
};

function mapDtoToModel(dto: SystemNotificationDto): SystemNotificationModel {
  let days: string[] = [];
  try {
    const raw = (dto as any).days_of_delivery ?? '';
    if (Array.isArray(raw)) {
      days = raw.map(String);
    } else if (typeof raw === 'string' && raw.trim()) {
      const s = raw.trim();
      try {
        const parsed = JSON.parse(s);
        if (Array.isArray(parsed)) days = parsed.map(String);
        else days = s.split(',').map((x: string) => x.trim()).filter((x: string) => !!x);
      } catch (e) {
        // Not JSON — accept comma-separated list
        days = s.split(',').map((x: string) => x.trim()).filter((x: string) => !!x);
      }
    }
  } catch (e) {
    days = [];
  }

  const toBool = (v: any) => {
    if (typeof v === 'boolean') return v;
    const s = String(v || '').toLowerCase();
    return s === 'true' || s === '1' || s === 't';
  };

  return {
    id: String(dto.id ?? ''),
    frequency: String(dto.frequency_option ?? ''),
    enablePush: toBool(dto.enable_push_notification),
    timeOfDelivery: String(dto.time_of_delivery ?? ''),
    daysOfDelivery: days,
    isActive: toBool(dto.is_active),
    createdAt: String(dto.created_at ?? ''),
    updatedAt: String(dto.updated_at ?? ''),
  };
}

function parseAndMapData(csvData: string[]): SystemNotificationModel[] {
  const headerMapping = {
    id: 'id',
    frequency_option: 'frequency_option',
    enable_push_notification: 'enable_push_notification',
    time_of_delivery: 'time_of_delivery',
    days_of_delivery: 'days_of_delivery',
    is_active: 'is_active',
    created_at: 'created_at',
    updated_at: 'updated_at'
  };

  const dtos = parseCsvToDtos(csvData, headerMapping, (rowData: any) => ({
    id: String(rowData.id ?? ''),
    frequency_option: String(rowData.frequency_option ?? ''),
    enable_push_notification: String(rowData.enable_push_notification ?? ''),
    time_of_delivery: String(rowData.time_of_delivery ?? ''),
    days_of_delivery: String(rowData.days_of_delivery ?? ''),
    is_active: String(rowData.is_active ?? ''),
    created_at: String(rowData.created_at ?? ''),
    updated_at: String(rowData.updated_at ?? ''),
  } as SystemNotificationDto));

  return dtos.map(mapDtoToModel);
}

export async function fetchSystemNotificationsFromApi(): Promise<SystemNotificationModel[]> {
  const queryConfig = createSqlQueryConfig(
    'system_notification_settings',
    'system_notification_settings',
    systemNotificationColumns,
    systemNotificationSearchFilter
  );

  // Debug wrapper: call executeQueryAndParse and log parsed DTOs/models for troubleshooting
  const result = await executeQueryAndParse<SystemNotificationModel>(queryConfig, 'system_notification_settings', (records: any[]) => {
    // Log intermediate records
    // eslint-disable-next-line no-console
    console.log('fetchSystemNotificationsFromApi: mapRecordsToModels input records:', JSON.stringify(records));
    const mapped = records.map(mapDtoToModel);
    // eslint-disable-next-line no-console
    console.log('fetchSystemNotificationsFromApi: mapped models from records:', JSON.stringify(mapped));
    return mapped;
  }, parseAndMapData);

  // eslint-disable-next-line no-console
  console.log('fetchSystemNotificationsFromApi: final result:', JSON.stringify(result));
  return result;
}
