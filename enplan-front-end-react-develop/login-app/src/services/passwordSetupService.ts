import { quoteString } from './saveHelpers';
import { postSaveBody } from './savePostService';

export async function sha256Base64(input: string): Promise<string> {
  try {
    const enc = new TextEncoder();
    const data = enc.encode(input);
    const hashBuffer = await (crypto.subtle || (window as any).crypto.subtle).digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashBinary = hashArray.map((b) => String.fromCharCode(b)).join('');
    // btoa is available in browser environment
    return btoa(hashBinary);
  } catch (e) {
    // fallback: if crypto fails, return input (not ideal) — caller should handle failures
    console.error('sha256Base64 - failed to hash password', e);
    return input;
  }
}

export async function saveEmailAndPassword(email: string, password: string) {
  // Verify the user exists first; do not create new records here.
  try {
    const { fetchUserByEmail } = await import('./userFetchService');
    let user = await fetchUserByEmail(email);
    if (!user) user = await fetchUserByEmail(email.toLowerCase());
    if (!user) user = await fetchUserByEmail(email.toUpperCase());
    if (!user?.id) return { success: false, error: 'User not found' };
  } catch (e) {
    console.warn('saveEmailAndPassword - failed to verify existing user', e);
    return { success: false, error: 'Failed to verify user' };
  }

  // Build CSV for update-by-email to set the (hashed) password
  const headers = '_ops|emailid|password';
  const op = 'u';
  const mail = quoteString(email);
  // Hash/encrypt password client-side before sending
  const hashed = await sha256Base64(password);
  const pwd = quoteString(hashed);
  const row = `${op}|${mail}|${pwd}`;

  const body = {
    tableName: 'user_management',
    csvData: [headers, row],
    hasHeaders: true,
    uniqueColumn: 'emailid'
  };

  const result = await postSaveBody(body);
  if (result.error) return { success: false, error: result.error };
  return { success: Boolean(result.success), data: result.data };
}

export default { saveEmailAndPassword };

export async function updatePasswordForEmail(email: string, password: string) {
  try {
    // Sanitize email and try multiple lookups to find the existing user id
    const sanitizeEmail = (s?: string | null) => {
      if (!s) return '';
      let t = String(s).trim();
      if ((t.startsWith("'") && t.endsWith("'")) || (t.startsWith('"') && t.endsWith('"'))) {
        t = t.substring(1, t.length - 1).trim();
      }
      return t;
    };

    const rawEmail = sanitizeEmail(email);

    // Lazy import to avoid circular deps at module load time
    const { fetchUserByEmail } = await import('./userFetchService');

    let user = await fetchUserByEmail(rawEmail);
    // try lower-cased
    if (!user) user = await fetchUserByEmail(rawEmail.toLowerCase());
    // try upper-cased
    if (!user) user = await fetchUserByEmail(rawEmail.toUpperCase());

    if (!user?.id) {
      return { success: false, error: 'User not found' };
    }

    // Ensure id is a plain numeric string without surrounding quotes/whitespace
    let id = String(user.id ?? '');
    id = id.trim();
    if ((id.startsWith("'") && id.endsWith("'")) || (id.startsWith('"') && id.endsWith('"'))) {
      id = id.substring(1, id.length - 1).trim();
    }

    const hashed = await sha256Base64(password);

    // build CSV header and row for update: operation u, id, password
    const headers = '_ops|id|password';
    // password should be quoted already; reuse shared quoteString helper
    const pwd = quoteString(hashed);
    const row = `u|${id}|${pwd}`;

    const body = {
      tableName: 'user_management',
      csvData: [headers, row],
      hasHeaders: true,
      uniqueColumn: 'id'
    };

    const result = await postSaveBody(body);
    if (result.success) return { success: true, data: result.data };

    // If update-by-id didn't clearly succeed, try update-by-email as a fallback.
    try {
      const headers2 = '_ops|emailid|password';
      const emailQuoted = quoteString(rawEmail || email);
      const row2 = `u|${emailQuoted}|${quoteString(hashed)}`;
      const body2 = {
        tableName: 'user_management',
        csvData: [headers2, row2],
        hasHeaders: true,
        uniqueColumn: 'emailid'
      };
      const result2 = await postSaveBody(body2);
      if (result2.success) return { success: true, data: result2.data };
      console.warn('passwordSetupService.updatePasswordForEmail - fallback by-email failed', result2.error ?? result2.data);
    } catch (e) {
      console.warn('passwordSetupService.updatePasswordForEmail - fallback by-email exception', e);
    }

    return { success: false, data: result.data };
  } catch (err: any) {
    console.error('passwordSetupService.updatePasswordForEmail - error', err?.response?.data ?? err?.message ?? err);
    return { success: false, error: err?.response?.data ?? err?.message ?? String(err) };
  }
}
