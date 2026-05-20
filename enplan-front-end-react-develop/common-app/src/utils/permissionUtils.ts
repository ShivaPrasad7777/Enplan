/**
 * Common permission utilities shared across microfrontends.
 * Extracted from duplicated implementations in multiple apps.
 */
export function getSessionSelectedPermissions() {
  try {
    const raw = sessionStorage.getItem('userPermissions');
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    if (!parsed || !Array.isArray(parsed.selectedPermissions)) return new Set();
    return new Set((parsed.selectedPermissions || []).map((p) => String(p)));
  } catch (e) {
    // Keep behavior consistent with other apps
    // eslint-disable-next-line no-console
    console.warn('Failed to read userPermissions from sessionStorage', e);
    return new Set();
  }
}

export function hasSessionPermission(permissionKey) {
  const set = getSessionSelectedPermissions();
  return set.has(permissionKey);
}

export default hasSessionPermission;
