import axios from 'axios';
import { createApiPayload } from 'commonApp/apiServiceUtils';

export async function executeQueryAndParse<T>(
  queryConfig: any,
  key: string,
  mapRecordsToModels: (records: any[]) => T[],
  parseCsvAndMap?: (csvData: string[]) => T[]
): Promise<T[]> {
  const payload = createApiPayload([queryConfig]);
  const API_PATH = '/api/v1/data/Data/ExecuteSqlQueries';
  const baseUrl = process.env.REACT_APP_DATA_API_URL;

  if (!baseUrl) {
    console.error('executeQueryAndParse: REACT_APP_DATA_API_URL environment variable is required');
    return [];
  }

  const API_URL = `${baseUrl}${API_PATH}`;

  const extractFromDataEntry = (dataEntry: any): T[] | null => {
    if (!dataEntry?.value) return null;

    const val = dataEntry.value;

    if (val.csvData && Array.isArray(val.csvData)) {
      const csvData = val.csvData as string[];
      if (csvData.length > 1 && parseCsvAndMap) return parseCsvAndMap(csvData);
    }

    if (val.records && Array.isArray(val.records) && val.records.length > 0) {
      return mapRecordsToModels(val.records);
    }

    if (Array.isArray(val) && val.length > 0) {
      return mapRecordsToModels(val);
    }

    return null;
  };

  const extractFromRootShapes = (root: any): T[] | null => {
    const sqlResultsRecords = root?.sqlResults?.[0]?.records;
    if (sqlResultsRecords) return mapRecordsToModels(sqlResultsRecords);

    const resultsRecords = root?.results?.[0]?.records;
    if (resultsRecords) return mapRecordsToModels(resultsRecords);

    const rootRecords = root?.records;
    if (rootRecords) return mapRecordsToModels(rootRecords);

    return null;
  };

  try {
    // Debug: log request details for troubleshooting missing data in views
    // eslint-disable-next-line no-console
    console.log('executeQueryAndParse: POST', API_URL, 'payload:', JSON.stringify(payload));
    const response = await axios.post(API_URL, payload);
    const root = response.data;
    // Debug: log the raw response for diagnostics
    // eslint-disable-next-line no-console
    console.log('executeQueryAndParse: Response root for key', key, ':', JSON.stringify(root));

    if (root?.status === 'Ok' && Array.isArray(root?.data)) {
      const dataEntry = root.data.find((item: any) => item?.key === key);
      const fromDataEntry = extractFromDataEntry(dataEntry);
      if (fromDataEntry) return fromDataEntry;
    }

    const fromRoot = extractFromRootShapes(root);
    if (fromRoot) return fromRoot;

    return [];
  } catch (error) {
    console.error('executeQueryAndParse: API call failed:', error);
    return [];
  }
}
