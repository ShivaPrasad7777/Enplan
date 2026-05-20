import axios from 'axios';

export interface AuthenticateResponse {
  success: boolean;
  message?: string;
  data?: any;
}

/**
 * Call backend authentication API to validate email + password.
 * Expects a .NET API endpoint at /api/v1/auth/authenticate (adjustable via REACT_APP_AUTH_API_URL)
 */
export async function authenticateUser(email: string, password: string): Promise<AuthenticateResponse> {
  try {
    const baseUrl = process.env.REACT_APP_AUTH_API_URL ?? process.env.REACT_APP_DATA_API_URL ?? '';
    const API_PATH = '/api/v1/authenticate';
    const url = baseUrl ? `${baseUrl}${API_PATH}` : API_PATH;

    const resp = await axios.post(url, { email, password });
    const root = resp?.data;
    // Normalize common shapes
    if (!root) return { success: false, message: 'No response' };

    // Typical shapes: { success: true, data: {...} }, { isAuthenticated: true }, { token: '...' }, { authenticated: true }
    if (typeof root === 'object' && root !== null) {
      const r = root as Record<string, any>;
      // prefer explicit success flag first
      if (r.success === true) return { success: true, message: r.message, data: r.data ?? r };
      if (r.isAuthenticated === true || r.authenticated === true) return { success: true, data: r };
      if (typeof r.token === 'string' && r.token.length > 0) return { success: true, data: r };
      // Some APIs return an object with status or ok
      if (r.ok === true) return { success: true, data: r };
    }

    // If API returns boolean true for success
    if (root === true) return { success: true, data: root };

    return { success: false, data: root };
  } catch (err: any) {
    console.error('authenticateUser failed', err);
    const msg = err?.response?.data?.message ?? err?.message ?? 'Authentication failed';
    return { success: false, message: String(msg) };
  }
}

export default { authenticateUser };
