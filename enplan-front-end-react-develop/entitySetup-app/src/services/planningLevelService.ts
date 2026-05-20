import { makeDataApiCall, parseCsvToDtos, createSqlQueryConfig, createApiPayload } from 'commonApp/apiServiceUtils';

/**
 * Data Transfer Object returned directly from the API CSV parsing layer.
 * Mirrors the CSV column aliases defined in `planningLevelColumns`.
 */
export interface PlanningLevelDto {
  /** Numeric DB id column (CSV alias: "Id") */
  Id: number;
  /** Name of the planning level (CSV alias: "LevelName") */
  LevelName: string;
}

/**
 * Client-side model used by UI components.
 * Uses string types for `value` fields to simplify usage in dropdowns.
 */
export interface PlanningLevelModel {
  /** String version of the numeric id suitable for form values */
  id: string;
  /** Display name for the planning level */
  levelName: string;
}

/**
 * Column configuration used to build the SQL query payload.
 * - `dboName` and `columnName` locate the column in the DB
 * - `aliasName` is the header expected in the returned CSV
 */
const planningLevelColumns = [
  { dboName: 'planning_level', columnName: 'id', dataType: 'SERIAL', aliasName: 'Id', output: true },
  { dboName: 'planning_level', columnName: 'level_name', dataType: 'VARCHAR', aliasName: 'LevelName', output: true },
];

/**
 * Map a raw DTO from the API layer to the client model.
 * Uses safe coercion and sensible defaults to avoid runtime crashes.
 */
function mapDtoToModel(dto: PlanningLevelDto): PlanningLevelModel {
  return {
    // Convert numeric id to string for use in form controls and dropdown values
    id: String(dto.Id ?? ''),
    // Ensure levelName is a string and default to empty if missing
    levelName: String(dto.LevelName ?? ''),
  };
}

/**
 * Fetch all planning levels from the data API, parse the CSV response,
 * and return an array of `PlanningLevelModel` for UI consumption.
 *
 * Steps:
 * 1. Build SQL query config using `planningLevelColumns`.
 * 2. Create API payload and call `makeDataApiCall` to get CSV rows.
 * 3. If CSV contains data, map CSV rows to DTOs and then to models.
 * 4. Return an empty array on any error or when no data is present.
 */
export async function fetchPlanningLevelsFromApi(): Promise<PlanningLevelModel[]> {
  try {
    const queryConfig = createSqlQueryConfig(
      'planning_level',
      'planning_level',
      planningLevelColumns,
      undefined,
      // Sort by id ascending
      [{ columnName: 'id', sortType: 1 }]
    );

    // Wrap query config(s) in the API payload format expected by the backend
    const payload = createApiPayload([queryConfig]);
    // Call the shared data API which returns CSV rows as string array
    const csvData = await makeDataApiCall<string>(payload);

    // CSV responses include a header row; require at least 2 rows
    if (Array.isArray(csvData) && csvData.length > 1) {
      // Map CSV header aliases to DTO property names (identity mapping here)
      const headerMapping = {
        Id: 'Id',
        LevelName: 'LevelName'
      };

      // Parse CSV rows into typed DTOs using the shared parser helper
      const dtos = parseCsvToDtos(csvData, headerMapping, (rowData) => ({
        Id: parseInt(String(rowData.Id ?? '0'), 10),
        LevelName: String(rowData.LevelName ?? ''),
      }));

      // Convert DTOs to UI-friendly models
      return dtos.map(mapDtoToModel);
    }

    // No data available
    return [];
  } catch (error: any) {
    // Log and return empty result to keep callers simple
    console.error('fetchPlanningLevelsFromApi: API call failed:', error);
    return [];
  }
}

/**
 * Convert planning levels into dropdown options expected by UI components.
 * Returns objects with `value` and `label` keys.
 */
export function planningLevelsToDropdownOptions(levels: PlanningLevelModel[]) {
  return levels.map(l => ({ value: l.id, label: l.levelName }));
}
