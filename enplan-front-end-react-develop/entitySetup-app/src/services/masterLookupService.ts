import { makeDataApiCall, parseCsvToDtos, createSqlQueryConfig, createApiPayload } from 'commonApp/apiServiceUtils';

// Lightweight model representing a master table entry returned by the service.
// - `id`: unique identifier for the master record (stringified numeric id)
// - `masterName`: the name of the master/table
// - `group`: optional group name this master belongs to
export interface SimpleMasterModel {
  id: string;
  masterName: string;
  group?: string;
}

// Column definitions used to build the SQL query config. Each entry describes
// where the column lives (`dboName`), its name (`columnName`), the expected
// data type, the CSV alias (`aliasName`) returned by the API, and whether it
// should be included in the output.
const masterColumns = [
  { dboName: 'mastertables', columnName: 'id', dataType: 'int', aliasName: 'Id', output: true },
  { dboName: 'mastertables', columnName: 'tablename', dataType: 'string', aliasName: 'TableName', output: true },
  { dboName: 'mastertables', columnName: 'groupname', dataType: 'string', aliasName: 'GroupName', output: true },
];

// Mapping of CSV header names to DTO keys used by `parseCsvToDtos`.
// This is a simple identity map for clarity; adjust if the API header names change.
const headerMapping = {
  Id: 'Id',
  TableName: 'TableName',
  GroupName: 'GroupName'
};

// Fetch master table entries from the backend and optionally filter by group.
// Steps:
// 1. Build a SQL query config describing the request using `masterColumns`.
// 2. Wrap the config in the API payload and call `makeDataApiCall` which returns
//    CSV-style rows (as an array of strings).
// 3. Parse CSV rows into DTO objects using `parseCsvToDtos` and `headerMapping`.
// 4. Map DTOs into `SimpleMasterModel` instances and optionally filter by `groupName`.
export async function fetchMastersByGroup(pageSize = 100, groupName?: string): Promise<SimpleMasterModel[]> {
  try {
    // Create the SQL query configuration. Parameters:
    // - 'GetMasterList': stored proc or query identifier
    // - 'mastertables': logical table name
    // - `masterColumns`: columns to select and their aliases
    // - undefined: no filters passed to the query
    // - sorting by `id` ascending
    // - offset 0, limited by `pageSize`
    const queryConfig = createSqlQueryConfig(
      'GetMasterList',
      'mastertables',
      masterColumns,
      undefined,
      [{ columnName: 'id', sortType: 1 }],
      0,
      pageSize
    );

    // Prepare and send API payload; API returns CSV rows as an array.
    const payload = createApiPayload([queryConfig]);
    const csvData = await makeDataApiCall<string>(payload);

    // Ensure we have more than just headers (length > 1) before parsing.
    if (Array.isArray(csvData) && csvData.length > 1) {
      // Convert CSV rows to DTOs. The row transformer enforces defaults for
      // missing values (empty string for Id and TableName, undefined for GroupName).
      const dtos = parseCsvToDtos(csvData, headerMapping, (rowData) => ({
        Id: rowData.Id ?? '',
        TableName: rowData.TableName ?? '',
        GroupName: rowData.GroupName ?? undefined,
      } as any));

      // Map DTOs to the public `SimpleMasterModel` shape, stringifying the id.
      const models = dtos.map(d => ({ id: String(d.Id ?? ''), masterName: String(d.TableName ?? ''), group: d.GroupName })) as SimpleMasterModel[];

      // If a group name is supplied, filter case-insensitively.
      if (typeof groupName === 'string' && groupName.trim() !== '') {
        return models.filter(m => (m.group ?? '').toLowerCase() === groupName.trim().toLowerCase());
      }

      return models;
    }

    // No data (or only header row) -> return empty list.
    return [];
  } catch (err) {
    // Log and return an empty array on error to keep callers simple.
    console.error('[masterLookupService] fetchMastersByGroup failed', err);
    return [];
  }
}

export default { fetchMastersByGroup };
