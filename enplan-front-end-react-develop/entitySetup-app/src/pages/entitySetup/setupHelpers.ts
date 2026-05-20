/**
 * Determine the normalized base path for entity-setup routes from a URL pathname.
 *
 * Rules:
 * - If the pathname contains both `admin` and `entity-setup`, return the admin route
 *   (`/admin/entity-setup`). This matches the admin-app routing structure.
 * - If the pathname contains `entity-setup` (but not `admin`), return the
 *   non-admin normalized route `/entitySetup` used by other apps.
 * - Otherwise return an empty string to indicate no entity-setup base path.
 *
 * Examples:
 * - `getBasePathFromPathname('/admin/entity-setup/list')` -> '/admin/entity-setup'
 * - `getBasePathFromPathname('/entity-setup/edit/123')` -> '/entitySetup'
 *
 * @param pathname - the URL pathname (for example `window.location.pathname`)
 * @returns normalized base path string for routing, or an empty string if none
 */
export function getBasePathFromPathname(pathname: string): string {
  // Split the pathname into segments and remove any empty strings caused by
  // leading/trailing slashes (e.g. '/a/b/' -> ['a','b']).
  const pathSegments = pathname.split('/').filter(Boolean);

  // Admin app uses the segment 'admin' together with the kebab-case
  // 'entity-setup'. Detect that specific combination first.
  const isAdminApp = pathSegments.includes('admin') && pathSegments.includes('entity-setup');
  if (isAdminApp) return '/admin/entity-setup';

  // Non-admin apps may include 'entity-setup' in the URL but use a different
  // normalized route name in our router (camelCase '/entitySetup').
  if (pathSegments.includes('entity-setup')) return '/entitySetup';

  // No entity-setup segment found in the pathname.
  return '';
}

export default getBasePathFromPathname;
