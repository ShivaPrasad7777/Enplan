import axios from 'axios';
import { createSqlQueryConfig, createApiPayload } from 'commonApp/apiServiceUtils';
import { authenticateWithSaml } from './ssoProviderService';
import { saveMinimalUser } from './authSaveService';

const DATA_API_PATH = '/api/v1/data/Data/ExecuteSqlQueries';

const getDataApiUrl = () => {
  const baseUrl = process.env.REACT_APP_DATA_API_URL;
  return baseUrl ? `${baseUrl}${DATA_API_PATH}` : DATA_API_PATH;
};

export async function fetchSamlResponseById(responseId: string): Promise<string | null> {
  try {
    const columns = [
      { dboName: 'saml_response', columnName: 'response_id', dataType: 'string', aliasName: 'response_id', output: true },
      { dboName: 'saml_response', columnName: 'saml_response', dataType: 'string', aliasName: 'saml_response', output: true }
    ];

    const searchFilter = { conditionOperator: 0, filters: [{ propertyName: 'response_id', value: responseId }] };
    const queryConfig = createSqlQueryConfig('saml_response', 'saml_response', columns, searchFilter);
    const payload = createApiPayload([queryConfig]);
    const resp = await axios.post(getDataApiUrl(), payload);
    const root = resp.data;

    const dataEntry = root?.data?.find?.((item: any) => item?.key === 'saml_response') ?? null;
    const val = dataEntry?.value;
    if (val) {
      if (Array.isArray(val.records) && val.records.length > 0) {
        const r = val.records[0];
        return String(r.saml_response ?? r.SAMLResponse ?? '');
      }
      if (Array.isArray(val.csvData) && val.csvData.length > 1) {
        const csv = val.csvData as string[];
        const headers = csv[0].split('|').map((h: string) => h.replace(/(^['"]|['"]$)/g, ''));
        const row = csv[1].split('|').map((v: string) => v.replace(/(^['"]|['"]$)/g, ''));
        const obj: any = {};
        headers.forEach((h: string, i: number) => { obj[h] = row[i]; });
        return String(obj.saml_response ?? obj.SAMLResponse ?? '');
      }
    }

    // fallback shapes - attempt to find records in common locations
    const rootRecords = root?.sqlResults?.[0]?.records ?? root?.results?.[0]?.records ?? root?.records;
    if (Array.isArray(rootRecords) && rootRecords.length > 0) {
      const rec = rootRecords[0];
      return String(rec?.saml_response ?? rec?.SAMLResponse ?? '');
    }

    return null;
  } catch (err) {
    console.error('fetchSamlResponseById failed', err);
    return null;
  }
}

export async function updateUserNamesByEmail(email: string, firstName: string, lastName: string) {
  try {
    // Reuse existing saveMinimalUser which mirrors the Microsoft OAuth save CSV behaviour.
    const res = await saveMinimalUser(firstName, lastName, email);
    return res;
  } catch (err) {
    console.error('updateUserNamesByEmail failed', err);
    return { success: false, error: String(err) };
  }
}

export async function handleSamlResponseFlow(responseId: string) {
  // Fetch stored SAML response
  const saml = await fetchSamlResponseById(responseId);
  if (!saml) return { success: false, error: 'SAML response not found' };

  // Authenticate with SSO API
  const authResp = await authenticateWithSaml('microsoft', saml);
  if (!authResp?.success) return { success: false, error: 'SSO authentication failed', data: authResp };

  const user = authResp?.user ?? authResp;
  const email = user?.email ?? '';
  const firstName = user?.firstName ?? user?.firstname ?? '';
  const lastName = user?.lastName ?? user?.lastname ?? '';

  if (email) {
    // Update user record firstname/lastname
    const updateRes = await updateUserNamesByEmail(email, firstName, lastName);
    return { success: Boolean(updateRes?.success), authResp, updateRes };
  }

  return { success: true, authResp };
}

export default { fetchSamlResponseById, handleSamlResponseFlow };
