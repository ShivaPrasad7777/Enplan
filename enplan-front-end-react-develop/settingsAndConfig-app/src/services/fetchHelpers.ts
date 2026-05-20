import { parseCsvToDtos } from 'commonApp/apiServiceUtils';
import { parseBool } from 'commonApp/parseUtils';

export type RowMapper<TDto> = (rowData: any) => TDto;
export type DtoToModel<TDto, TModel> = (dto: TDto) => TModel;

export function parseCsvToModels<TDto, TModel>(
  csvData: string[],
  headerMapping: Record<string, string>,
  rowMapper: RowMapper<TDto>,
  mapDtoToModel: DtoToModel<TDto, TModel>
): TModel[] {
  if (!csvData || csvData.length < 2) return [];

  const dtos = parseCsvToDtos(csvData, headerMapping, (rowData: any) => rowMapper(rowData));
  const models = dtos.map(mapDtoToModel);
  return models;
}

// small helper to coerce boolean-like csv values consistently when building row mappers
export function parseBoolSafe(value: any): boolean {
  return parseBool(value);
}

// Build a reusable row-mapper for parseCsvToDtos. It accepts an ordered
// list of field names and an optional map of per-field converters.
// Example usage found in services:
// makeRowMapper<DtoType>(['id','name'], { name: v => v==null?undefined:String(v) })
export function makeRowMapper<TDto>(fields: string[], converters?: Record<string, (v: any) => any>): RowMapper<TDto> {
  return (rowData: any) => {
    const dto: any = {};
    for (const f of fields) {
      const raw = rowData[f];
      if (converters && typeof converters[f] === 'function') {
        dto[f] = converters[f](raw);
      } else {
        // default: preserve null/undefined as-is, otherwise coerce to string
        dto[f] = raw == null ? raw : String(raw);
      }
    }
    return dto as TDto;
  };
}
