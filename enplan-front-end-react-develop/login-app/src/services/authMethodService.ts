import axios from 'axios';
import { createSqlQueryConfig, createApiPayload } from 'commonApp/apiServiceUtils';

const DATA_API_PATH = '/api/v1/data/Data/ExecuteSqlQueries';
const getDataApiUrl = () => {
  const baseUrl = process.env.REACT_APP_DATA_API_URL;
  return baseUrl ? `${baseUrl}${DATA_API_PATH}` : DATA_API_PATH;
};

export interface AuthMethodRecord {
  id?: number;
  method_name?: string;
  description?: string;
  is_active?: boolean;
  is_enable?: boolean;
  [key: string]: any;
}

export async function fetchAuthenticationMethodMaster(): Promise<AuthMethodRecord[] | null> {
  try {
    const columns = [
      { dboName: 'authentication_method_master', columnName: 'id', dataType: 'SERIAL', aliasName: 'id', output: true },
      { dboName: 'authentication_method_master', columnName: 'method_name', dataType: 'string', aliasName: 'method_name', output: true },
      { dboName: 'authentication_method_master', columnName: 'description', dataType: 'string', aliasName: 'description', output: true },
      { dboName: 'authentication_method_master', columnName: 'is_active', dataType: 'boolean', aliasName: 'is_active', output: true },
      { dboName: 'authentication_method_master', columnName: 'is_enable', dataType: 'boolean', aliasName: 'is_enable', output: true }
    ];

    const queryConfig = createSqlQueryConfig('authentication_method_master', 'authentication_method_master', columns, null);
    const payload = createApiPayload([queryConfig]);
    const resp = await axios.post(getDataApiUrl(), payload);
    const root = resp?.data ?? null;

    const dataEntry = Array.isArray(root?.data) ? root.data.find((d: any) => d?.key === 'authentication_method_master') : null;
    const val = dataEntry?.value;
    if (val) {
      if (Array.isArray(val.records) && val.records.length > 0) return val.records as AuthMethodRecord[];
      if (Array.isArray(val.csvData) && val.csvData.length > 1) {
        const csv = val.csvData as string[];
        const headers = csv[0].split('|').map(h => h.replace(/(^['"]|['"]$)/g, ''));
        const rows = csv.slice(1);
        const records: any[] = rows.map(r => {
          const cols = r.split('|').map(v => v.replace(/(^['"]|['"]$)/g, ''));
          const obj: any = {};
          headers.forEach((h: string, i: number) => { obj[h] = cols[i]; });
          return obj;
        });
        return records as AuthMethodRecord[];
      }
    }

    const rootRecords = root?.sqlResults?.[0]?.records ?? root?.results?.[0]?.records ?? root?.records;
    if (Array.isArray(rootRecords) && rootRecords.length > 0) return rootRecords as AuthMethodRecord[];

    return null;
  } catch (err) {
    console.error('fetchAuthenticationMethodMaster failed', err);
    return null;
  }
}

export async function isAuthenticatorAppEnabled(): Promise<boolean> {
  try {
    const records = await fetchAuthenticationMethodMaster();
    if (!records) return false;
    const target = records.find(r => String(r?.method_name ?? '').trim() === 'Authenticator App');
    if (!target) return false;

    const toBool = (v: any) => {
      if (typeof v === 'boolean') return v;
      if (typeof v === 'number') return v !== 0;
      if (typeof v === 'string') {
        const s = v.trim().toLowerCase();
        if (s === 'true' || s === 't' || s === '1') return true;
        if (s === 'false' || s === 'f' || s === '0') return false;
      }
      return Boolean(v);
    };

    return toBool(target.is_active) && toBool(target.is_enable);
  } catch (err) {
    console.error('isAuthenticatorAppEnabled failed', err);
    return false;
  }
}

export default { fetchAuthenticationMethodMaster, isAuthenticatorAppEnabled };
