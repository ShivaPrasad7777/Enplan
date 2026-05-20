/**
 * Permission utilities for Settings & Configuration module
 */

export interface UserPermissions {
  activeModule?: string;
  activeSubmodule?: string;
  enabledModules?: string[];
  selectedPermissions?: string[];
}

/**
 * Get user permissions from session storage
 */
export const getUserPermissions = (): UserPermissions | null => {
  try {
    const permissionsStr = sessionStorage.getItem("userPermissions");
    if (permissionsStr) {
      return JSON.parse(permissionsStr) as UserPermissions;
    }
  } catch (error) {
    console.error("Error parsing user permissions:", error);
  }
  return null;
};

/**
 * Check if user has a specific permission
 */
export const hasPermission = (permissionName: string): boolean => {
  const permissions = getUserPermissions();
  const selectedPermissions = permissions?.selectedPermissions || [];
  return selectedPermissions.includes(permissionName);
};

/**
 * Check if user has CONFIG_SETTINGS permission
 */
export const hasConfigSettingsPermission = (): boolean => {
  return hasPermission('CONFIG_SETTINGS');
};
