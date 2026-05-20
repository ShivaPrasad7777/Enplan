import axios from 'axios';

const resolveTwoFactorApiBase = () => {
  const candidate = process.env.REACT_APP_SETTINGS_AND_CONFIG_API_URL;
  if (candidate) return candidate.endsWith('/') ? candidate.slice(0, -1) : candidate;
  if (typeof window !== 'undefined' && window.location?.origin) return window.location.origin;
  return 'http://localhost:8099';
};

export interface CheckRegistrationResponse {
  hasAuthenticatorRegistered?: boolean;
  [key: string]: any;
}

export async function checkMicrosoftAuthenticatorRegistration(email: string): Promise<CheckRegistrationResponse | null> {
  try {
    const api = resolveTwoFactorApiBase();
    const url = `${api}/api/2fa/microsoft-authenticator/check-registration`;
    const body = { userEmail: String(email) };
    const resp = await axios.post(url, body, { headers: { 'Content-Type': 'application/json' } });
    return resp?.data ?? null;
  } catch (err) {
    console.error('Failed to check microsoft authenticator registration', err);
    return null;
  }
}

export interface SetupResponse {
  qrCodeImageUrl?: string;
  [key: string]: any;
}

export async function initiateAuthenticatorSetup(email: string): Promise<SetupResponse | null> {
  try {
    const api = resolveTwoFactorApiBase();
    const url = `${api}/api/2fa/authenticator/setup`;
    const body = { userId: String(email), userEmail: String(email) };
    const resp = await axios.post(url, body, { headers: { 'Content-Type': 'application/json' } });
    return resp?.data ?? null;
  } catch (err) {
    console.error('Failed to initiate authenticator setup', err);
    return null;
  }
}

export interface ValidateResponse {
  success?: boolean;
  message?: string;
  [key: string]: any;
}

export async function validateTotpCode(email: string, totpCode: string): Promise<ValidateResponse | null> {
  try {
    const api = resolveTwoFactorApiBase();
    const url = `${api}/api/2fa/authenticator/validate`;
    const body = { userId: String(email), totpCode: String(totpCode) };
    const resp = await axios.post(url, body, { headers: { 'Content-Type': 'application/json' } });
    return resp?.data ?? null;
  } catch (err) {
    console.error('Failed to validate TOTP code', err);
    return null;
  }
}

export default { checkMicrosoftAuthenticatorRegistration, initiateAuthenticatorSetup };
