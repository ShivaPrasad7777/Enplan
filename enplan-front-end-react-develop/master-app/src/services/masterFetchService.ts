import { fetchCsvModels } from './fetchHelpers';
// Reusable fetchMasterById service
export async function fetchMasterById(id: string): Promise<any> {
  if (!id) throw new Error('Master table ID is required');
  const baseUrl = process.env.REACT_APP_DATA_API_URL ?? '';
  const url = `${baseUrl}/api/v1/data/MasterTables/GetMasterTable?id=${encodeURIComponent(id)}`;
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json'
    }
  });
  if (!response.ok) {
    throw new Error(`Failed to fetch master table: ${response.status}`);
  }
  const result = await response.json();
  return result.data;
}

export interface MasterDto {
  Id: string;
  SourceDatabaseId?: string;
  TableName?: string;
  GroupName?: string;
  IsPredefined?: boolean | string;
  IsDependentMaster?: boolean;
  IsUsed?: boolean;
  EnableBuddy?: boolean;
  ImportSqlQuery?: string;
  CreatedBy?: string;
  CreatedDate?: string;
  UpdatedBy?: string;
  UpdatedDate?: string;
}

export interface MasterModel {
  id: string;
  masterName: string;
  group?: string;
  isPredefined?: boolean;
  type?: string;
  toggle?: boolean;
  buddy?: boolean;
  isUsed?: boolean;
  createdDate?: string;
  updatedDate?: string;
  tableData?: { rows?: any[]; columns?: string[] };
  serial?: number;
}

const masterColumns = [
  { dboName: 'mastertables', columnName: 'id', dataType: 'int', aliasName: 'id', output: true },
  { dboName: 'mastertables', columnName: 'sourcedatabaseid', dataType: 'string', aliasName: 'sourcedatabaseid', output: true },
  { dboName: 'mastertables', columnName: 'tablename', dataType: 'string', aliasName: 'tablename', output: true },
  { dboName: 'mastertables', columnName: 'groupname', dataType: 'string', aliasName: 'groupname', output: true },
  { dboName: 'mastertables', columnName: 'isdependentmaster', dataType: 'boolean', aliasName: 'isdependentmaster', output: true },
  { dboName: 'mastertables', columnName: 'enablebuddy', dataType: 'boolean', aliasName: 'enablebuddy', output: true },
  { dboName: 'mastertables', columnName: 'importsqlquery', dataType: 'string', aliasName: 'importsqlquery', output: false },
  { dboName: 'mastertables', columnName: 'createdby', dataType: 'string', aliasName: 'createdby', output: true },
  { dboName: 'mastertables', columnName: 'createddate', dataType: 'datetime', aliasName: 'createddate', output: true },
  { dboName: 'mastertables', columnName: 'updatedby', dataType: 'string', aliasName: 'updatedby', output: true },
  { dboName: 'mastertables', columnName: 'updateddate', dataType: 'datetime', aliasName: 'updateddate', output: true }
  ,{ dboName: 'mastertables', columnName: 'isused', dataType: 'boolean', aliasName: 'isused', output: true }
  ,{ dboName: 'mastertables', columnName: 'ispredefined', dataType: 'boolean', aliasName: 'ispredefined', output: true }
];

const masterSearchFilter = { conditionOperator: 0, filters: [] };
// Default ordering: preserve DB insertion order by `id` (newest first)
const masterOrderBy: any[] = [{ columnName: 'id', sortType: 1 }];

function mapDtoToModel(dto: MasterDto): MasterModel {
  return {
    id: String(dto.Id ?? ''),
    masterName: String(dto.TableName ?? dto.Tablename ?? ''),
    group: dto.GroupName ?? undefined,
    isPredefined: typeof dto.IsPredefined === 'string' ? dto.IsPredefined.trim().toLowerCase() === 'true' : Boolean(dto.IsPredefined ?? false),
    type: (dto.IsDependentMaster === true) ? 'Dependent Master' : 'Independent Master',
    // Toggle value isn't present in the DB; default the UI toggle to Enabled
    toggle: true,
    buddy: dto.EnableBuddy ?? undefined,
    isUsed: dto.IsUsed ?? undefined,
    createdDate: dto.CreatedDate ?? undefined,
    updatedDate: dto.UpdatedDate ?? undefined,
    tableData: dto.TableData ?? undefined,
    
  };
}

const headerMapping = {
  Id: 'id',
  SourceDatabaseId: 'sourcedatabaseid',
  TableName: 'tablename',
  GroupName: 'groupname',
  IsPredefined: 'ispredefined',
  IsDependentMaster: 'isdependentmaster',
  EnableBuddy: 'enablebuddy',
  ImportSqlQuery: 'importsqlquery',
  CreatedBy: 'createdby',
  CreatedDate: 'createddate',
  UpdatedBy: 'updatedby',
  UpdatedDate: 'updateddate',
  IsUsed: 'isused'
};

// Normalization and fetching logic centralized in fetchHelpers

function rowDataToDto(rowData: any): MasterDto {
  return {
    Id: String(rowData.Id ?? ''),
    SourceDatabaseId: String(rowData.SourceDatabaseId ?? rowData.sourcedatabaseid ?? ''),
    TableName: String(rowData.TableName ?? rowData.TableName ?? rowData.tablename ?? ''),
    GroupName: rowData.GroupName ?? rowData.groupname ?? undefined,
    IsPredefined:
      typeof rowData.IsPredefined === 'string'
        ? rowData.IsPredefined.trim().toLowerCase() === 'true'
        : Boolean(rowData.IsPredefined ?? rowData.ispredefined),
    IsDependentMaster:
      typeof rowData.IsDependentMaster === 'string'
        ? rowData.IsDependentMaster.trim().toLowerCase() === 'true'
        : Boolean(rowData.IsDependentMaster ?? rowData.isdependentmaster),
    EnableBuddy:
      typeof rowData.EnableBuddy === 'string'
        ? rowData.EnableBuddy.trim().toLowerCase() === 'true'
        : Boolean(rowData.EnableBuddy ?? rowData.enablebuddy),
    IsUsed:
      typeof rowData.IsUsed === 'string'
        ? rowData.IsUsed.trim().toLowerCase() === 'true'
        : Boolean(rowData.IsUsed ?? rowData.isused),
    ImportSqlQuery: rowData.ImportSqlQuery ?? rowData.importsqlquery ?? undefined,
    CreatedBy: rowData.CreatedBy ?? rowData.createdby ?? undefined,
    CreatedDate: String(rowData.CreatedDate ?? rowData.createddate ?? ''),
    UpdatedBy: rowData.UpdatedBy ?? rowData.updatedby ?? undefined,
    UpdatedDate: String(rowData.UpdatedDate ?? rowData.updateddate ?? '')
  } as MasterDto;
}

export async function fetchMastersFromApi(pageSize = 100, groupName?: string): Promise<MasterModel[]> {
  const models = await fetchCsvModels<MasterDto, MasterModel>({
    queryName: 'GetMasterList',
    tableName: 'mastertables',
    columns: masterColumns,
    headerMapping,
    rowToDto: rowDataToDto,
    mapDtoToModel,
    pageSize,
    orderBy: masterOrderBy,
    paginate: true
  });
  // The API returns rows in DB order; the UI requires the last record to appear first.
  // Reverse the array so the last returned row becomes the first in the UI.
  const ordered = models.slice().reverse();

  // If a groupName filter was provided, apply it (case-insensitive) and
  // then re-assign serial numbers based on the filtered ordering.
  const filtered = typeof groupName === 'string' && groupName.trim() !== ''
    ? ordered.filter(m => (m.group ?? '').toLowerCase() === groupName.trim().toLowerCase())
    : ordered;

  const modelsWithSerial = filtered.map((m, idx) => ({ ...m, serial: idx + 1 }));
  const groupSuffix = groupName ? ', filtered by group=' + groupName : '';
  console.log('Assigned serial numbers to ' + modelsWithSerial.length + ' records (reversed order' + groupSuffix + ')');
  if (modelsWithSerial.length > 0) console.log('Sample Master record:', modelsWithSerial[0]);
  return modelsWithSerial;
}

export default { fetchMastersFromApi };
