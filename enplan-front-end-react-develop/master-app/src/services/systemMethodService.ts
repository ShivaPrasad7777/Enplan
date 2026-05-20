import { fetchCsvModels } from './fetchHelpers';

export interface SystemMethodDto {
  Id: string;
  Key: string;
  Label: string;
}

export interface SystemMethodModel {
  id: string;
  key: string;
  label: string;
}

const systemMethodColumns = [
  { dboName: 'systemmethod', columnName: 'id', dataType: 'int', aliasName: 'id', output: true },
  { dboName: 'systemmethod', columnName: 'key', dataType: 'string', aliasName: 'key', output: true },
  { dboName: 'systemmethod', columnName: 'label', dataType: 'string', aliasName: 'label', output: true }
];

const headerMapping = {
  Id: 'id',
  Key: 'key',
  Label: 'label'
};

function rowToDto(rowData: any): SystemMethodDto {
  return {
    Id: String(rowData.Id ?? ''),
    Key: String(rowData.Key ?? ''),
    Label: String(rowData.Label ?? '')
  } as SystemMethodDto;
}

function mapDtoToModel(dto: SystemMethodDto): SystemMethodModel {
  return {
    id: String(dto.Id ?? ''),
    key: String(dto.Key ?? ''),
    label: String(dto.Label ?? '')
  };
}


export async function fetchSystemMethods(): Promise<SystemMethodModel[]> {
  const models = await fetchCsvModels<SystemMethodDto, SystemMethodModel>({
    queryName: 'GetSystemMethod',
    tableName: 'systemmethod',
    columns: systemMethodColumns,
    headerMapping,
    rowToDto,
    mapDtoToModel,
    pageSize: 500
  });
  return models;
}

export default { fetchSystemMethods };
