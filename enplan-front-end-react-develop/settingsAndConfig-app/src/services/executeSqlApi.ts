import axios from 'axios';

/**
 * Execute SQL queries payload against the data API and return the root response.
 * Centralizes base URL, path, error handling and logging.
 */
export async function executeSqlQueriesPayload(payload: any): Promise<any> {
  const API_PATH = '/api/v1/data/Data/ExecuteSqlQueries';
  const baseUrl = process.env.REACT_APP_DATA_API_URL;
  if (!baseUrl) {
    console.error('executeSqlQueriesPayload: REACT_APP_DATA_API_URL environment variable is required');
    throw new Error('Missing REACT_APP_DATA_API_URL');
  }
  const API_URL = `${baseUrl}${API_PATH}`;

  try {
    const response = await axios.post(API_URL, payload);
    return response.data;
  } catch (error: any) {
    console.error('executeSqlQueriesPayload: API call failed', error);
    if (error.response) {
      console.error('executeSqlQueriesPayload: response data', error.response.data);
      console.error('executeSqlQueriesPayload: response status', error.response.status);
    }
    throw error;
  }
}
