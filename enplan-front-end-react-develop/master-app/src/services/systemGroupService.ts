import { fetchCsvModels } from './fetchHelpers';

export interface SystemGroupDto {
  Id: string;
  Label: string;
}

export interface SystemGroupModel {
  id: string;
  label: string;
}

const systemGroupColumns = [
  { dboName: 'systemgroup', columnName: 'id', dataType: 'int', aliasName: 'id', output: true },
  { dboName: 'systemgroup', columnName: 'label', dataType: 'string', aliasName: 'label', output: true }
];

const headerMapping = {
  Id: 'id',
  Label: 'label'
};

function rowToDto(rowData: any): SystemGroupDto {
  return {
    Id: String(rowData.Id ?? ''),
    Label: String(rowData.Label ?? '')
  } as SystemGroupDto;
}

function mapDtoToModel(dto: SystemGroupDto): SystemGroupModel {
  return {
    id: String(dto.Id ?? ''),
    label: String(dto.Label ?? '')
  };
}


export async function fetchSystemGroups(): Promise<SystemGroupModel[]> {
  const models = await fetchCsvModels<SystemGroupDto, SystemGroupModel>({
    queryName: 'GetSystemGroups',
    tableName: 'systemgroup',
    columns: systemGroupColumns,
    headerMapping,
    rowToDto,
    mapDtoToModel,
    pageSize: 500
  });
  return models;
}

export default { fetchSystemGroups };
