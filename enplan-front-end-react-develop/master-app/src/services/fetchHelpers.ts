import {
  makeDataApiCall,
  parseCsvToDtos,
  createSqlQueryConfig,
  createApiPayload
} from 'commonApp/apiServiceUtils';

export function normalizeRawCsvResponse(rawCsvResponse: any): string[] | undefined {
  if (Array.isArray(rawCsvResponse)) return rawCsvResponse;
  if (typeof rawCsvResponse === 'string') return rawCsvResponse.split(/\r?\n/).filter((l: string) => l.length > 0);
  if (rawCsvResponse && typeof rawCsvResponse === 'object') {
    if (Array.isArray(rawCsvResponse.records)) return rawCsvResponse.records;
    if (Array.isArray(rawCsvResponse.data)) return rawCsvResponse.data;
    if (typeof rawCsvResponse.csv === 'string') return rawCsvResponse.csv.split(/\r?\n/).filter(Boolean);
  }
  return undefined;
}

export interface FetchCsvModelsOptions<TDto, TModel> {
  queryName: string;
  tableName: string;
  columns: any[];
  headerMapping: any;
  rowToDto: (row: any) => TDto;
  mapDtoToModel: (dto: TDto) => TModel;
  pageSize?: number;
  paginate?: boolean;
  orderBy?: Array<{ columnName: string; sortType: number }>;
}

export async function fetchCsvModels<TDto, TModel>(opts: FetchCsvModelsOptions<TDto, TModel>): Promise<TModel[]> {
  const pageSize = opts.pageSize ?? 500;
  if (opts.paginate) {
    let page = 1;
    let headerLine: string | null = null;
    const accumulatedRows: string[] = [];

    while (true) {
      const queryConfig = createSqlQueryConfig(
        opts.queryName,
        opts.tableName,
        opts.columns,
        undefined,
        opts.orderBy,
        page,
        pageSize
      );

      const payload = createApiPayload([queryConfig]);
      const rawCsvResponse = await makeDataApiCall<any>(payload);
      const csvData = normalizeRawCsvResponse(rawCsvResponse);
      if (!Array.isArray(csvData) || csvData.length === 0) break;

      const [hdr, ...rows] = csvData;
      if (!headerLine) headerLine = hdr;
      accumulatedRows.push(...rows);

      if (rows.length < pageSize) break;
      page += 1;
    }

    if (!headerLine || accumulatedRows.length === 0) return [];
    const csvCombined = [headerLine, ...accumulatedRows];
    const dtos = parseCsvToDtos<TDto>(csvCombined, opts.headerMapping, opts.rowToDto as any);
    const models = dtos.map(opts.mapDtoToModel as any);
    return models;
  }

  // Single page fetch
  const queryConfig = createSqlQueryConfig(
    opts.queryName,
    opts.tableName,
    opts.columns,
    undefined,
    opts.orderBy,
    0,
    pageSize
  );

  const payload = createApiPayload([queryConfig]);
  const rawCsvResponse = await makeDataApiCall<any>(payload);
  const csvData = normalizeRawCsvResponse(rawCsvResponse);
  if (!csvData || csvData.length === 0) return [];

  const dtos = parseCsvToDtos<TDto>(csvData, opts.headerMapping, opts.rowToDto as any);
  const models = dtos.map(opts.mapDtoToModel as any);
  return models;
}

export default { normalizeRawCsvResponse, fetchCsvModels };
