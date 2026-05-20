import axios from 'axios';
import { createSqlQueryConfig, createApiPayload } from 'commonApp/apiServiceUtils';

export interface SmsGatewayEntry {
  gateway_id: string;
  name: string;
}

// Query the correct table `public.sms_gateway` and select `gateway_id` and `name`
const smsGatewayColumns = [
  { dboName: 'sms_gateway', columnName: 'gateway_id', dataType: 'int', aliasName: 'gateway_id', output: true },
  { dboName: 'sms_gateway', columnName: 'name', dataType: 'string', aliasName: 'name', output: true },
];

const smsGatewaySearchFilter = { conditionOperator: 0, filters: [] };

// Refactored fetchSmsGatewaysFromApi to reduce cognitive complexity
export async function fetchSmsGatewaysFromApi(): Promise<SmsGatewayEntry[]> {
  const queryConfig = createSqlQueryConfig('sms_gateway', 'sms_gateway', smsGatewayColumns, smsGatewaySearchFilter);
  const payload = createApiPayload([queryConfig]);
  const baseUrl = process.env.REACT_APP_DATA_API_URL;
  if (!baseUrl) {
    console.error('fetchSmsGatewaysFromApi: REACT_APP_DATA_API_URL is required');
    return [];
  }
  const API_URL = `${baseUrl}/api/v1/data/Data/ExecuteSqlQueries`;
  try {
    const resp = await axios.post(API_URL, payload);
    return parseSmsGatewayResponse(resp.data);
  } catch (e) {
    console.error('fetchSmsGatewaysFromApi: failed', e);
    return [];
  }
}

function parseSmsGatewayResponse(root: any): SmsGatewayEntry[] {
  if (root?.status === 'Ok' && Array.isArray(root.data)) {
    const entry = root.data.find((d: any) => d?.key === 'sms_gateway');
    const value = entry?.value;
    if (Array.isArray(value)) return value as SmsGatewayEntry[];
    if (value?.records) return value.records as SmsGatewayEntry[];
    if (Array.isArray(value?.csvData)) return parseCsvData(value.csvData);
  }

  const altRecords = root?.results?.[0]?.records ?? root?.records;
  if (Array.isArray(altRecords)) return altRecords as SmsGatewayEntry[];
  return [];
}

function parseCsvData(csvData: string[]): SmsGatewayEntry[] {
  const rows: string[] = csvData.slice(1);
  const stripQuotes = (s?: string) => {
    if (!s) return '';
    let v = String(s).trim();
    if ((v.startsWith("'") && v.endsWith("'")) || (v.startsWith('"') && v.endsWith('"'))) {
      v = v.substring(1, v.length - 1);
    }
    return v;
  };

  return rows.map((row) => {
    const cols = row.split('|').map((c: string) => (c === undefined || c === null) ? '' : c.trim());
    return {
      gateway_id: stripQuotes(cols[0] || ''),
      name: stripQuotes(cols[1] || ''),
    } as SmsGatewayEntry;
  });
}

export default { fetchSmsGatewaysFromApi };
