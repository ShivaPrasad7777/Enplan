import axios from 'axios';
import { getSaveEndpoint } from './saveHelpers';

export async function postSaveBody(body: any) {
  const url = getSaveEndpoint();
  try {
    console.debug('savePostService.postSaveBody - POST', url, body);
    const resp = await axios.post(url, body, { headers: { 'Content-Type': 'application/json' }, timeout: 20000 });
    console.debug('savePostService.postSaveBody - response', resp?.status, resp?.data);
    const respData = resp?.data;
    const statusStr = String(respData?.status ?? '').toLowerCase();
    const isSuccess = resp.status === 200 && (statusStr === 'ok' || statusStr === 'success' || !respData?.status);
    return { success: isSuccess, data: respData, status: resp.status };
  } catch (err: any) {
    console.error('savePostService.postSaveBody - error', err?.response?.data ?? err?.message ?? err);
    return { success: false, error: err?.response?.data ?? err?.message ?? String(err) };
  }
}

export default { postSaveBody };
