import axios from 'axios';
import smsGatewayFetchService, { SmsGatewayEntry } from './smsGatewayFetchService';

export interface SmsGateway {
  gateway_id: number;
  name: string;
}

export interface SmsCredentials {
  id?: number;
  gateway_name?: string;
  account_sid?: string;
  auth_token?: string;
  phone_number?: string;
  api_key?: string;
  api_secret?: string;
  brand_name?: string;
  sender_id?: string;
  is_active?: boolean;
}

function getBaseUrl() {
  // Prefer the Settings & Config API URL when available for channel/sms
  if (process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL) return process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
  if (process.env.REACT_APP_CHANNEL_API_URL) return process.env.REACT_APP_CHANNEL_API_URL;
  if (process.env.REACT_APP_PROXY_URL) {
    const proxy = process.env.REACT_APP_PROXY_URL;
    return proxy.includes('localhost') ? proxy.replace(/localhost:\d+/, 'localhost:8099') : proxy;
  }
  if (process.env.REACT_APP_DATA_API_URL) return process.env.REACT_APP_DATA_API_URL;
  return 'http://localhost:8099';
}

export async function fetchSmsGateways(): Promise<SmsGateway[]> {
  try {
    const list = await smsGatewayFetchService.fetchSmsGatewaysFromApi();
    console.debug('fetchSmsGateways: dotnet returned', list);
    return (list || []).map((e: SmsGatewayEntry) => ({
      gateway_id: Number(e.gateway_id),
      name: String(e.name)
    }));
  } catch (err) {
    console.warn('fetchSmsGateways: dotnet fetch failed, falling back to legacy endpoint', err);
    const base = getBaseUrl();
    const url = `${base}/api/sms-gateway/list`;
    const resp = await axios.get(url, { withCredentials: true });
    return resp.data || [];
  }
}

export async function validateTwilio(credentials: SmsCredentials) {
  const base = getBaseUrl();
  const url = `${base}/api/sms-gateway/twilio/validate`;
  return axios.post(url, {
    accountSid: credentials.account_sid,
    authToken: credentials.auth_token,
    phoneNumber: credentials.phone_number,
  }, { withCredentials: true });
}

export async function validateNexmo(credentials: SmsCredentials) {
  const base = getBaseUrl();
  const url = `${base}/api/sms-gateway/nexmo/validate`;
  return axios.post(url, {
    apiKey: credentials.api_key,
    apiSecret: credentials.api_secret,
    brandName: credentials.brand_name,
  }, { withCredentials: true });
}

export async function saveSmsCredentials(credentials: SmsCredentials) {
  const base = getBaseUrl();
  const url = `${base}/api/sms-gateway/credentials`;
  return axios.post(url, credentials, { withCredentials: true });
}

export default {
  fetchSmsGateways,
  validateTwilio,
  validateNexmo,
  saveSmsCredentials,
};
