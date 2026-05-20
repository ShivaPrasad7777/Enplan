/**
 * Normalizes the common ExecuteSqlQueries API response shapes and returns an array of models.
 * It supports: value.csvData, value.records, value (array), root.sqlResults, root.results, root.records
 */
export function extractModelsFromExecuteSqlResponse<TDto, TModel>(
  root: any,
  queryKey: string,
  parseCsvToDtos: (csvData: string[], headerMapping: any, rowParser: (row: any) => TDto) => TDto[],
  headerMapping: any,
  rowParser: (row: any) => TDto,
  dtoToModel: (dto: TDto) => TModel
): TModel[] {
  if (!root) return [];

  const modelsFromData = extractModelsFromData(root, queryKey, parseCsvToDtos, headerMapping, rowParser, dtoToModel);
  if (modelsFromData.length > 0) return modelsFromData;

  return extractModelsFromFallbackShapes(root, dtoToModel);
}

export function parseBooleanFlag(val: any): boolean {
  if (typeof val === 'boolean') return val;
  if (val == null) return false;
  const s = String(val).trim().toLowerCase();
  return s === 'true' || s === '1' || s === 't';
}

function extractModelsFromData<TDto, TModel>(
  root: any,
  queryKey: string,
  parseCsvToDtos: (csvData: string[], headerMapping: any, rowParser: (row: any) => TDto) => TDto[],
  headerMapping: any,
  rowParser: (row: any) => TDto,
  dtoToModel: (dto: TDto) => TModel
): TModel[] {
  if (!Array.isArray(root.data)) return [];

  const dataEntry = root.data.find((item: any) => item?.key === queryKey);
  if (!dataEntry?.value) return [];

  const value = dataEntry.value;
  if (value.csvData && Array.isArray(value.csvData) && value.csvData.length > 1) {
    return parseCsvToDtos(value.csvData, headerMapping, rowParser).map(dtoToModel);
  }
  if (value.records && Array.isArray(value.records) && value.records.length > 0) {
    return value.records.map((r: any) => dtoToModel(r as TDto));
  }
  if (Array.isArray(value) && value.length > 0) {
    return value.map((r: any) => dtoToModel(r as TDto));
  }

  return [];
}

function extractModelsFromFallbackShapes<TDto, TModel>(
  root: any,
  dtoToModel: (dto: TDto) => TModel
): TModel[] {
  if (root?.sqlResults?.[0]?.records && Array.isArray(root.sqlResults[0].records)) {
    return root.sqlResults[0].records.map((r: any) => dtoToModel(r as TDto));
  }
  if (root?.results?.[0]?.records && Array.isArray(root.results[0].records)) {
    return root.results[0].records.map((r: any) => dtoToModel(r as TDto));
  }
  if (Array.isArray(root.records)) {
    return root.records.map((r: any) => dtoToModel(r as TDto));
  }

  return [];
}
