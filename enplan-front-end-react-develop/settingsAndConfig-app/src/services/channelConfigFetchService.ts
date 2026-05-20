import {
  parseCsvToDtos, 
  createSqlQueryConfig,
  createApiPayload,
} from 'commonApp/apiServiceUtils';
import { extractModelsFromExecuteSqlResponse, parseBooleanFlag } from './fetchServiceUtils';

export interface ChannelConfigDto {
  id: string;
  provider: string;
  webhook_url?: string;
  tenant_id?: string;
  client_id?: string;
  client_secret?: string;
  channel_name?: string;
  channel_id?: string;
  workspace_name?: string;
  oauth_token?: string;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface ChannelConfigModel {
  id: string;
  provider: string;
  webhook_url?: string;
  tenant_id?: string;
  client_id?: string;
  client_secret?: string;
  channel_name?: string;
  channel_id?: string;
  workspace_name?: string;
  oauth_token?: string;
  is_active?: boolean;
  is_enable?: boolean;
  created_at?: string;
  updated_at?: string;
}

const channelConfigColumns = [
  { dboName: 'channel_integration_config', columnName: 'id', dataType: 'SERIAL', aliasName: 'id', output: true },
  { dboName: 'channel_integration_config', columnName: 'provider', dataType: 'VARCHAR', aliasName: 'provider', output: true },
  { dboName: 'channel_integration_config', columnName: 'webhook_url', dataType: 'VARCHAR', aliasName: 'webhook_url', output: true },
  { dboName: 'channel_integration_config', columnName: 'tenant_id', dataType: 'VARCHAR', aliasName: 'tenant_id', output: true },
  { dboName: 'channel_integration_config', columnName: 'client_id', dataType: 'VARCHAR', aliasName: 'client_id', output: true },
  { dboName: 'channel_integration_config', columnName: 'client_secret', dataType: 'VARCHAR', aliasName: 'client_secret', output: true },
  { dboName: 'channel_integration_config', columnName: 'channel_name', dataType: 'VARCHAR', aliasName: 'channel_name', output: true },
  { dboName: 'channel_integration_config', columnName: 'channel_id', dataType: 'VARCHAR', aliasName: 'channel_id', output: true },
  { dboName: 'channel_integration_config', columnName: 'workspace_name', dataType: 'VARCHAR', aliasName: 'workspace_name', output: true },
  { dboName: 'channel_integration_config', columnName: 'oauth_token', dataType: 'VARCHAR', aliasName: 'oauth_token', output: true },
  { dboName: 'channel_integration_config', columnName: 'is_active', dataType: 'boolean', aliasName: 'is_active', output: true },
  { dboName: 'channel_integration_config', columnName: 'created_at', dataType: 'timestamp', aliasName: 'created_at', output: true },
  { dboName: 'channel_integration_config', columnName: 'updated_at', dataType: 'timestamp', aliasName: 'updated_at', output: true },
];

const channelConfigSearchFilter = {
  conditionOperator: 0,
  filters: []
};

function mapDtoToModel(dto: ChannelConfigDto): ChannelConfigModel {
  return {
    id: dto.id,
    provider: dto.provider,
    webhook_url: dto.webhook_url,
    tenant_id: dto.tenant_id,
    client_id: dto.client_id,
    client_secret: dto.client_secret,
    channel_name: dto.channel_name,
    channel_id: dto.channel_id,
    workspace_name: dto.workspace_name,
    oauth_token: dto.oauth_token,
    is_active: parseBooleanFlag(dto.is_active),
    is_enable: parseBooleanFlag(dto.is_active),
    created_at: dto.created_at,
    updated_at: dto.updated_at,
  };
}

export async function fetchChannelConfigsFromApi(): Promise<ChannelConfigModel[]> {
  const queryConfig = createSqlQueryConfig(
    'channel_integration_config',
    'channel_integration_config',
    channelConfigColumns,
    channelConfigSearchFilter
  );

  const payload = createApiPayload([queryConfig]);

  console.log('fetchChannelConfigsFromApi: Request payload:', JSON.stringify(payload, null, 2));

  const baseUrl = process.env.REACT_APP_DATA_API_URL;
  if (!baseUrl) {
    console.error('fetchChannelConfigsFromApi: REACT_APP_DATA_API_URL environment variable is required');
    return [];
  }

  try {
      const root = await (await import('./executeSqlApi')).executeSqlQueriesPayload(payload);
      console.log('fetchChannelConfigsFromApi: Full API response:', JSON.stringify(root, null, 2));
      return extractModelsFromExecuteSqlResponse<ChannelConfigDto, ChannelConfigModel>(
        root,
        'channel_integration_config',
        parseCsvToDtos,
        {
          id: 'id',
          provider: 'provider',
          webhook_url: 'webhook_url',
          tenant_id: 'tenant_id',
          client_id: 'client_id',
          client_secret: 'client_secret',
          channel_name: 'channel_name',
          channel_id: 'channel_id',
          workspace_name: 'workspace_name',
          oauth_token: 'oauth_token',
          is_active: 'is_active',
          created_at: 'created_at',
          updated_at: 'updated_at',
        },
        (rowData: any) => ({
          id: String(rowData.id ?? ''),
          provider: String(rowData.provider ?? ''),
          webhook_url: String(rowData.webhook_url ?? ''),
          tenant_id: String(rowData.tenant_id ?? ''),
          client_id: String(rowData.client_id ?? ''),
          client_secret: String(rowData.client_secret ?? ''),
          channel_name: String(rowData.channel_name ?? ''),
          channel_id: String(rowData.channel_id ?? ''),
          workspace_name: String(rowData.workspace_name ?? ''),
          oauth_token: String(rowData.oauth_token ?? ''),
          is_active: ((): boolean => {
            if (typeof rowData.is_active === 'boolean') return rowData.is_active;
            if (rowData.is_active == null) return false;
            const s = String(rowData.is_active).trim().toLowerCase();
            return s === 'true' || s === '1' || s === 't';
          })(),
          created_at: String(rowData.created_at ?? ''),
          updated_at: String(rowData.updated_at ?? ''),
        } as ChannelConfigDto),
        mapDtoToModel
      );
  } catch (error: any) {
    console.error('fetchChannelConfigsFromApi: Error fetching channel configs:', error);
    if (error.response) {
      console.error('fetchChannelConfigsFromApi: Error response data:', error.response.data);
      console.error('fetchChannelConfigsFromApi: Error response status:', error.response.status);
    }
    return [];
  }
}
