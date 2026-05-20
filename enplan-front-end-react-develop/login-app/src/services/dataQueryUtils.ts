import axios from 'axios';
import { createSqlQueryConfig, createApiPayload } from 'commonApp/apiServiceUtils';
import { getDataApiUrl, extractRecordsFromRoot } from './apiResponseUtils';

export async function queryUserManagementByEmail(cols: any[], email: string, orderBy?: any[]): Promise<any[] | null> {
  // Normalize email to lowercase to handle case-sensitivity issues
  const normalizedEmail = String(email).toLowerCase().trim();
  
  const filters = {
    conditionOperator: 0,
    filters: [
      { propertyName: 'emailid', value: normalizedEmail }
    ]
  };

  const queryConfig = createSqlQueryConfig('user_management', 'user_management', cols, filters, orderBy ?? []);
  const payload = createApiPayload([queryConfig]);
  const API_URL = getDataApiUrl();

  const resp = await axios.post(API_URL, payload);
  const root = resp?.data;
  const records = extractRecordsFromRoot(root, 'user_management', cols);
  return records ?? null;
}

export default { queryUserManagementByEmail };
