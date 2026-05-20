import { queryUserManagementByEmail } from './dataQueryUtils';
import { resolveJsonField, safeSetSessionItem } from './apiResponseUtils';

export interface UserPermissionsDto {
  activeModule?: string | null;
  enabledModules: string[];
  activeSubmodule?: string | null;
  selectedPermissions?: any[];
}

export async function fetchUserPermissionsByEmail(email: string): Promise<UserPermissionsDto | null> {
  try {
    // Normalize email to lowercase for consistent querying
    const normalizedEmail = String(email).toLowerCase().trim();
    
    const cols = [
      { dboName: 'user_management', columnName: 'id', dataType: 'SERIAL', aliasName: 'id', output: true },
      { dboName: 'user_management', columnName: 'emailid', dataType: 'string', aliasName: 'emailid', output: true },
      { dboName: 'user_management', columnName: 'permissions', dataType: 'jsonb', aliasName: 'permissions', output: true }
    ];

    const records = await queryUserManagementByEmail(cols, normalizedEmail);
    if (!records || records.length === 0) {
      console.warn('No user management records found for email:', normalizedEmail);
      return null;
    }

    const r = records[0];
    const perms = resolveJsonField(r, 'permissions');
    let enabled: string[] = [];
    if (perms && typeof perms === 'object') {
      const arr = perms.enabledModules ?? perms.enabledmodules ?? perms.enabled ?? [];
      if (Array.isArray(arr)) {
        enabled = arr.map((x: any) => String(x));
      } else if (arr != null) {
        enabled = [String(arr)];
      }
    }

    safeSetSessionItem('userPermissions', perms);
    
    // Log for debugging when userPermissions is successfully created
    console.log('userPermissions session object created for:', normalizedEmail, perms);

    return {
      activeModule: perms?.activeModule ?? null,
      enabledModules: enabled,
      activeSubmodule: perms?.activeSubmodule ?? null,
      selectedPermissions: perms?.selectedPermissions ?? []
    };
  } catch (err) {
    console.error('Failed to fetch user permissions by email', email, err);
    return null;
  }
}

export async function fetchEnabledModulesForSessionEmail(): Promise<string[]> {
  try {
    const tryKeys = ['email', 'emailid', 'userEmail', 'currentUserEmail', 'currentUser', 'user', 'username'];

    const getSessionItem = (k: string): string | undefined => {
      try { return sessionStorage.getItem(k) ?? undefined; } catch (e) { return undefined; }
    };

    const extractEmail = (raw: string | undefined): string | undefined => {
      if (!raw) return undefined;
      const trimmed = raw.trim();
      if (trimmed.startsWith('{')) {
        try {
          const parsed = JSON.parse(trimmed);
          return parsed?.email ?? parsed?.emailid ?? parsed?.username;
        } catch (e) {
          // not JSON, continue
        }
      }
      if (trimmed.includes('@')) return trimmed;
      return undefined;
    };

    let email: string | undefined;
    for (const k of tryKeys) {
      const raw = getSessionItem(k);
      const found = extractEmail(raw);
      if (found) { email = String(found).toLowerCase().trim(); break; }
    }

    if (!email) return [];

    const cols = [
      { dboName: 'user_management', columnName: 'id', dataType: 'SERIAL', aliasName: 'id', output: true },
      { dboName: 'user_management', columnName: 'firstname', dataType: 'string', aliasName: 'firstname', output: true },
      { dboName: 'user_management', columnName: 'lastname', dataType: 'string', aliasName: 'lastname', output: true },
      { dboName: 'user_management', columnName: 'phonenumber', dataType: 'string', aliasName: 'phonenumber', output: true },
      { dboName: 'user_management', columnName: 'role', dataType: 'string', aliasName: 'role', output: true },
      { dboName: 'user_management', columnName: 'department', dataType: 'string', aliasName: 'department', output: true },
      { dboName: 'user_management', columnName: 'emailid', dataType: 'string', aliasName: 'emailid', output: true },
      { dboName: 'user_management', columnName: 'permissions', dataType: 'jsonb', aliasName: 'permissions', output: true }
    ];
    const orderBy: any[] = [];
    const records = await queryUserManagementByEmail(cols, email, orderBy);
    if (!records || records.length === 0) return [];

    const rec = records[0];
    const permissions = resolveJsonField(rec, 'permissions');
    if (!permissions) return [];
    let enabled: any[] = [];
    if (Array.isArray(permissions.enabledModules)) {
      enabled = permissions.enabledModules;
    } else if (permissions.enabledModules != null && permissions.enabledModules !== undefined) {
      enabled = [String(permissions.enabledModules)];
    } else {
      enabled = [];
    }

    const normalized = enabled.map((m: any) => String(m));
    safeSetSessionItem('userPermissions', permissions);
    return normalized;
  } catch (err) {
    console.error('fetchEnabledModulesForSessionEmail: failed', err);
    return [];
  }
}

export default { fetchUserPermissionsByEmail, fetchEnabledModulesForSessionEmail };
