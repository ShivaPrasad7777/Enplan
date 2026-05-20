import {
  makeDataApiCall,
  parseCsvToDtos,
  createSqlQueryConfig,
  createApiPayload,
} from 'commonApp/apiServiceUtils';

export interface SsoDto {
  Id: string;
  Name?: string;
  Description?: string;
  IsActive?: boolean;
  IsEnable: boolean;
  CreatedAt?: string;
  UpdatedAt?: string;
}

export interface SsoModel {
  id: string;
  name?: string;
  description?: string;
  isactive?: boolean;
  isenable: boolean;
  createdat?: string;
  updatedat?: string;
}

const ssoColumns = [
  { dboName: 'sso_provider', columnName: 'provider_id', dataType: 'SERIAL', aliasName: 'Id', output: true },
  { dboName: 'sso_provider', columnName: 'name', dataType: 'VARCHAR', aliasName: 'Name', output: true },
  { dboName: 'sso_provider', columnName: 'description', dataType: 'VARCHAR', aliasName: 'Description', output: true },
  { dboName: 'sso_provider', columnName: 'is_active', dataType: 'BOOLEAN', aliasName: 'IsActive', output: true },
  { dboName: 'sso_provider', columnName: 'is_enable', dataType: 'BOOLEAN', aliasName: 'IsEnable', output: true },
  { dboName: 'sso_provider', columnName: 'created_at', dataType: 'TIMESTAMP', aliasName: 'CreatedAt', output: true },
  { dboName: 'sso_provider', columnName: 'updated_at', dataType: 'TIMESTAMP', aliasName: 'UpdatedAt', output: true },
];

// Filter to only enabled providers (is_enable = true)
const ssoSearchFilter = {
  conditionOperator: 0,
  filters: [
    {
      propertyName: 'is_enable',
      value: true,
    },
  ],
};

const ssoOrderBy = [
  { columnName: 'name', sortType: 1 },
];

function mapDtoToModel(dto: SsoDto): SsoModel {
  return {
    id: dto.Id,
    name: dto.Name,
    description: dto.Description,
    isactive: !!dto.IsActive,
    isenable: !!dto.IsEnable,
    createdat: dto.CreatedAt,
    updatedat: dto.UpdatedAt,
  } as SsoModel;
}

/**
 * Fetch enabled SSO providers using ExecuteSqlQueries via commonApp utilities.
 * Returns true if at least one enabled provider exists.
 */
export async function fetchEnabledSsoProviders(apiBase?: string): Promise<boolean> {
  const queryConfig = createSqlQueryConfig('sso_provider', 'sso_provider', ssoColumns, ssoSearchFilter, ssoOrderBy);
  const payload = createApiPayload([queryConfig]);

  const csvData = await makeDataApiCall<string>(payload, apiBase);

  // If API returned CSV rows (header + at least one data row), there is at least one enabled provider
  return Array.isArray(csvData) && csvData.length > 1;
}

export async function fetchSsoProvidersFromApi(apiBase?: string): Promise<SsoModel[]> {
  const queryConfig = createSqlQueryConfig('sso_provider', 'sso_provider', ssoColumns, ssoSearchFilter, ssoOrderBy);
  const payload = createApiPayload([queryConfig]);

  const csvData = await makeDataApiCall<string>(payload, apiBase);

  if (Array.isArray(csvData) && csvData.length > 1) {
    debugger; // Debugger statement to inspect raw CSV data returned from API
    const headerMapping = {
      Id: 'Id',
      Name: 'Name',
      Description: 'Description',
      IsActive: 'IsActive',
      IsEnable: 'IsEnable',
      CreatedAt: 'CreatedAt',
      UpdatedAt: 'UpdatedAt',
    };

    const dtos = parseCsvToDtos(csvData, headerMapping, (rowData: any) => ({
      Id: String(rowData.Id ?? ''),
      Name: rowData.Name ?? undefined,
      Description: rowData.Description ?? undefined,
      IsActive: rowData.IsActive ?? false,
      IsEnable: rowData.IsEnable ?? false,
      CreatedAt: String(rowData.CreatedAt ?? ''),
      UpdatedAt: rowData.UpdatedAt ?? undefined,
    } as SsoDto));

    const models = dtos.map(mapDtoToModel);
    console.log('Mapped SSO provider models from API data:', models);
    return models;
  }

  // Fallback: return empty array
  return [];
}

export default fetchEnabledSsoProviders;
