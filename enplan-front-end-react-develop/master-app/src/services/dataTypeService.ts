import { fetchCsvModels } from './fetchHelpers';

export interface DataTypeDto {
  Id: string;
  Key: string;
  Label: string;
}

export interface DataTypeModel {
  id: string;
  key: string;
  label: string;
}

const dataTypeColumns = [
  { dboName: 'datatypemaster', columnName: 'id', dataType: 'int', aliasName: 'id', output: true },
  { dboName: 'datatypemaster', columnName: 'key', dataType: 'string', aliasName: 'key', output: true },
  { dboName: 'datatypemaster', columnName: 'label', dataType: 'string', aliasName: 'label', output: true }
];

const headerMapping = {
  Id: 'id',
  Key: 'key',
  Label: 'label'
};

function rowToDto(rowData: any): DataTypeDto {
  return {
    Id: String(rowData.Id ?? ''),
    Key: String(rowData.Key ?? ''),
    Label: String(rowData.Label ?? '')
  } as DataTypeDto;
}

function mapDtoToModel(dto: DataTypeDto): DataTypeModel {
  return {
    id: String(dto.Id ?? ''),
    key: String(dto.Key ?? ''),
    label: String(dto.Label ?? '')
  };
}


export async function fetchDataTypes(): Promise<DataTypeModel[]> {
  const models = await fetchCsvModels<DataTypeDto, DataTypeModel>({
    queryName: 'GetDataTypeMaster',
    tableName: 'datatypemaster',
    columns: dataTypeColumns,
    headerMapping,
    rowToDto,
    mapDtoToModel,
    pageSize: 500
  });
  return models;
}

export default { fetchDataTypes };
