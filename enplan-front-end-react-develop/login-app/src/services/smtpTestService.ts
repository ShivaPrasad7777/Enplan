import axios from 'axios';
import { createSqlQueryConfig, createApiPayload } from 'commonApp/apiServiceUtils';

const DATA_API_PATH = '/api/v1/data/Data/ExecuteSqlQueries';
const getDataApiUrl = () => {
  const baseUrl = process.env.REACT_APP_DATA_API_URL;
  return baseUrl ? `${baseUrl}${DATA_API_PATH}` : DATA_API_PATH;
};

export async function fetchSmtpConfigByEmail(email: string) {
  try {
    // Query smtp_config table - backend stores provider entries; match by from_email or username?
    // We'll fetch all active smtp_config rows and pick the first active one for simplicity.
    const columns = [
      { dboName: 'smtp_config', columnName: 'id', dataType: 'SERIAL', aliasName: 'id', output: true },
      { dboName: 'smtp_config', columnName: 'provider', dataType: 'string', aliasName: 'provider', output: true },
      { dboName: 'smtp_config', columnName: 'smtp_server', dataType: 'string', aliasName: 'smtp_server', output: true },
      { dboName: 'smtp_config', columnName: 'port', dataType: 'integer', aliasName: 'port', output: true },
      { dboName: 'smtp_config', columnName: 'encryption', dataType: 'string', aliasName: 'encryption', output: true },
      { dboName: 'smtp_config', columnName: 'username', dataType: 'string', aliasName: 'username', output: true },
      { dboName: 'smtp_config', columnName: 'password', dataType: 'string', aliasName: 'password', output: true },
      { dboName: 'smtp_config', columnName: 'from_email', dataType: 'string', aliasName: 'from_email', output: true },
      { dboName: 'smtp_config', columnName: 'is_active', dataType: 'boolean', aliasName: 'is_active', output: true }
    ];

    // Filter active configs only
    const searchFilter = { conditionOperator: 0, filters: [{ propertyName: 'is_active', value: true }] };
    const queryConfig = createSqlQueryConfig('smtp_config', 'smtp_config', columns, searchFilter);
    const payload = createApiPayload([queryConfig]);
    const resp = await axios.post(getDataApiUrl(), payload);
    const root = resp.data;
    const dataEntry = Array.isArray(root?.data) ? root.data.find((d: any) => d?.key === 'smtp_config') : null;
    const val = dataEntry?.value;
    if (val) {
      if (Array.isArray(val.records) && val.records.length > 0) return val.records[0];
      if (Array.isArray(val.csvData) && val.csvData.length > 1) {
        const csv = val.csvData as string[];
        const headers = csv[0].split('|').map(h => h.replace(/(^['"]|['"]$)/g, ''));
        const row = csv[1].split('|').map(v => v.replace(/(^['"]|['"]$)/g, ''));
        const obj: any = {};
        headers.forEach((h: string, i: number) => { obj[h] = row[i]; });
        return obj;
      }
    }

    const rootRecords = root?.sqlResults?.[0]?.records ?? root?.results?.[0]?.records ?? root?.records;
    if (Array.isArray(rootRecords) && rootRecords.length > 0) return rootRecords[0];

    return null;
  } catch (err) {
    console.error('fetchSmtpConfigByEmail failed', err);
    return null;
  }
}

export async function sendSmtpTest(provider: string, toEmail: string) {
  try {
    // Prefer Settings & Config API URL for deployed server, fall back to existing vars
    const apiBase = process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL ?? process.env.REACT_APP_API_BASE_URL ?? 'http://localhost:8099';
    const url = `${apiBase.replace(/\/$/, '')}/api/notification/smtp/send-test`;
    const params = { provider, toEmail };
    const resp = await axios.post(url, {}, { params });
    return resp.data;
  } catch (err: any) {
    console.error('sendSmtpTest failed', err?.response?.data ?? err?.message ?? err);
    throw err;
  }
}

export async function validateOtp(email: string, otp: string) {
  try {
    // Prefer Settings & Config API URL for deployed server, fall back to existing vars
    const apiBase = process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL ?? process.env.REACT_APP_API_BASE_URL ?? 'http://localhost:8099';
    const url = `${apiBase.replace(/\/$/, '')}/api/notification/smtp/validate-otp`;
    const params = { email, otp };
    const resp = await axios.post(url, {}, { params });
    return resp.data;
  } catch (err: any) {
    console.error('validateOtp failed', err?.response?.data ?? err?.message ?? err);
    throw err;
  }
}

export default { fetchSmtpConfigByEmail, sendSmtpTest, validateOtp };
