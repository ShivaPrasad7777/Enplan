import { quoteString } from './saveHelpers';
import { postSaveBody } from './savePostService';

export async function saveMinimalUser(firstname: string, lastname: string, email: string) {
  // Save into public.user_management table. Only firstname, lastname, email are provided; set password to NULL.
  // Build CSV using the same conventions as settingsAndConfig saveServiceUtils

  // use shared quoteString helper

  // Determine whether to insert a new user or update an existing one.
  // Try to find existing user by email (try original, lower, upper case)
  let existingUserId: string | null = null;
  try {
    const { fetchUserByEmail } = await import('./userFetchService');
    let user = await fetchUserByEmail(email);
    if (!user) user = await fetchUserByEmail(email.toLowerCase());
    if (!user) user = await fetchUserByEmail(email.toUpperCase());
    if (user?.id) existingUserId = String(user.id);
  } catch (e) {
    // ignore lookup errors and fall back to insert
    console.warn('authSaveService.saveMinimalUser - failed to lookup existing user', e);
  }

  const first = quoteString(firstname);
  const last = quoteString(lastname);
  // Use actual null in code to avoid hard-coded password strings.
  // When serializing into the CSV row, explicitly write the SQL/CSV NULL literal.
  const pwd: null = null;

  let body: any;
  if (existingUserId) {
    // sanitize id
    let id = existingUserId.trim();
    if ((id.startsWith("'") && id.endsWith("'")) || (id.startsWith('"') && id.endsWith('"'))) {
      id = id.substring(1, id.length - 1).trim();
    }
    const headers = '_ops|id|firstname|lastname';
    const row = `u|${id}|${first}|${last}`;
    body = {
      tableName: 'user_management',
      csvData: [headers, row],
      hasHeaders: true,
      uniqueColumn: 'id'
    };
  } else {
    // No existing user found by email: do not insert new records.
    // Business logic requires updating existing records only to avoid duplicates.
    return { success: false, error: 'User not found' };
  }

  const result = await postSaveBody(body);
  if (result.error) return { success: false, error: result.error };
  return { success: Boolean(result.success), data: result.data };
}

export default { saveMinimalUser };
