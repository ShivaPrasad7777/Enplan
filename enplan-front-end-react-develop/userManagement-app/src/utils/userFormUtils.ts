import React from 'react';
import type { UserFormData } from '../types/UserFormData';

// Utility functions for user forms
export const convertSelfReportingToBoolean = (value: any): boolean => {
  console.log('🔍 convertSelfReportingToBoolean input:', value, 'type:', typeof value);
  
  // Handle explicit true values
  if (value === true || value === 'true' || value === 1 || value === '1' || value === 'True' || value === 'TRUE') {
    console.log('🔍 convertSelfReportingToBoolean result: true');
    return true;
  }
  
  // Handle explicit false values
  if (value === false || value === 'false' || value === 0 || value === '0' || value === 'False' || value === 'FALSE') {
    console.log('🔍 convertSelfReportingToBoolean result: false');
    return false;
  }
  
  // Handle null, undefined, empty string, or any other falsy values as false
  if (value === null || value === undefined || value === '' || value === 'null' || value === 'undefined') {
    console.log('🔍 convertSelfReportingToBoolean result: false (null/undefined/empty)');
    return false;
  }
  
  // For any other value, return false by default (don't use Boolean() as it can be misleading)
  console.log('🔍 convertSelfReportingToBoolean result: false (default)');
  return false;
};

export const parseArrayData = (data: any): any[] => {
  if (Array.isArray(data)) return data;
  if (typeof data === 'string' && data.trim()) {
    try {
      const parsed = JSON.parse(data);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

export const parsePermissionsData = (data: any): any => {
  if (typeof data === 'object' && data !== null) {
    if (data.enabledModules && data.selectedPermissions) return data;
    try {
      const parsed = typeof data === 'string' ? JSON.parse(data) : data;
      return parsed;
    } catch {
      return { enabledModules: [], selectedPermissions: [], activeModule: null, activeSubmodule: null };
    }
  }
  
  if (typeof data === 'string' && data.trim()) {
    try {
      const parsed = JSON.parse(data);
      return parsed;
    } catch {
      return { enabledModules: [], selectedPermissions: [], activeModule: null, activeSubmodule: null };
    }
  }
  
  return { enabledModules: [], selectedPermissions: [], activeModule: null, activeSubmodule: null };
};

export const createUserFormData = (userData: any, sourceData: any): UserFormData => {
  // Debug logging for self-reporting
  console.log('🔍 createUserFormData - userData.selfreporting:', userData.selfreporting, 'type:', typeof userData.selfreporting);
  const isSelfReporting = convertSelfReportingToBoolean(userData.selfreporting);
  console.log('🔍 convertSelfReportingToBoolean result:', isSelfReporting);
  
  return {
    id: userData.id?.toString(),
    firstName: userData.firstname ?? '',
    lastName: userData.lastname ?? '',
    phoneNumber: userData.phonenumber ?? '',
    role: userData.role ?? '',
    department: userData.department ?? '',
    emailId: userData.emailid ?? '',
    selfReporting: isSelfReporting,
    reportingManager: isSelfReporting ? 'Self' : (userData.reportingmanager ?? ''),
    dottedLineManager: isSelfReporting ? '' : (userData.dottedorprojectmanager ?? ''),
    regions: parseArrayData(sourceData.regions),
    countries: parseArrayData(sourceData.countries),
    divisions: parseArrayData(sourceData.divisions),
    groups: parseArrayData(sourceData.groups),
    departments: parseArrayData(sourceData.departments),
    classes: parseArrayData(sourceData.class),
    subClasses: parseArrayData(sourceData.subClass),
    permissions: parsePermissionsData(sourceData.permissions)
  };
};

export const isInAdminApp = (): boolean => window.location.pathname.includes('/admin/user-management');

export const getNavigationPath = (hasUsers: boolean): string => {
  const adminPath = isInAdminApp() ? '/admin/user-management' : '/user-management';
  return hasUsers ? `${adminPath}/list` : `${adminPath}/welcome`;
};

export const getContextAwareNavigationPath = (hasUsers: boolean, hasRoles: boolean): string => {
  const adminPath = isInAdminApp() ? '/admin/user-management' : '/user-management';
  
  // If there are roles but no users, we should return to roles list
  // This handles: Roles tab → Users tab (goes to /create) → Back/Cancel (should return to /roles)
  if (!hasUsers && hasRoles) {
    return `${adminPath}/roles`;
  }
  
  // Otherwise use the standard navigation logic
  return hasUsers ? `${adminPath}/list` : `${adminPath}/welcome`;
};

export const navigateToUserManagement = (navigate: any): void => {
  navigate(isInAdminApp() ? '/admin/user-management' : '/user-management');
};

export const handleError = (error: any, setNotification: any, navigate: any, message: string = 'An error occurred. Please try again.'): void => {
  console.error('Error:', error);
  setNotification({ type: 'error', message });
  navigateToUserManagement(navigate);
};

// Normalize permissions for saving to backend
// UI may store permissions as strings with module/submodule prefixes like "Admin-User Related-ADD_USER"
// This function ensures `selectedPermissions` contains only the permission keys (e.g., "ADD_USER")
export const normalizePermissionsForSave = (permissions: any): any => {
  const parsed = parsePermissionsData(permissions) ?? { enabledModules: [], selectedPermissions: [], activeModule: null, activeSubmodule: null };
  const sel = Array.isArray(parsed.selectedPermissions) ? parsed.selectedPermissions : [];
  const normalizedSelected = sel.map((p: any) => {
    if (typeof p !== 'string') return p;
    const parts = p.split('-');
    return parts.length > 0 ? parts[parts.length - 1] : p;
  });
  return {
    enabledModules: parsed.enabledModules ?? [],
    selectedPermissions: normalizedSelected,
    activeModule: parsed.activeModule ?? null,
    activeSubmodule: parsed.activeSubmodule ?? null
  };
};

/**
 * Parse role permissions from a role object
 * Handles both string and object formats
 * @param role - The role object containing permissions
 * @returns Parsed permissions object or null if not found
 */
export const parseRolePermissions = (role: any): any => {
  if (!role?.permissions) return null;
  try {
    return typeof role.permissions === 'string' ? JSON.parse(role.permissions) : role.permissions;
  } catch (e) {
    return role.permissions;
  }
};

/**
 * Apply role permissions to form data
 * Creates a permissions object structure from role permissions
 * @param roleName - The name of the selected role
 * @param roles - Array of available roles
 * @returns Permissions object to merge into form data, or null if role not found
 */
export const applyRolePermissionsToFormData = (roleName: string, roles: any[]): any => {
  const selectedRoleName = String(roleName ?? '').trim();
  const matchingRole = roles.find((r: any) => r.rolename === selectedRoleName);
  
  if (!matchingRole) {
    return null;
  }
  
  const rolePerms = parseRolePermissions(matchingRole);
  
  if (rolePerms && Array.isArray(rolePerms.enabledModules) && Array.isArray(rolePerms.selectedPermissions)) {
    return {
      enabledModules: rolePerms.enabledModules.slice().sort((a: string, b: string) => a.localeCompare(b)),
      selectedPermissions: rolePerms.selectedPermissions.slice().sort((a: string, b: string) => a.localeCompare(b)),
      activeModule: null,
      activeSubmodule: null,
      sourceRole: selectedRoleName,
      userCustomized: false
    };
  } else {
    return {
      enabledModules: [],
      selectedPermissions: [],
      activeModule: null,
      activeSubmodule: null,
      sourceRole: selectedRoleName,
      userCustomized: false
    };
  }
};

// Interface for form data state management
export interface FormDataState {
  setFormData: (data: UserFormData) => void;
  setOriginalFormData: (data: UserFormData) => void;
  setOriginalPermissionData: (data: UserFormData) => void;
  setIsDataSaved: (saved: boolean) => void;
  setIsPermissionSaved: (saved: boolean) => void;
  setIsUserDetailsSavedToFrontend: (saved: boolean) => void;
  setIsPermissionsSavedToFrontend: (saved: boolean) => void;
  setSavedUserId: (id: string) => void;
  currentUserIdRef: React.RefObject<string | null>;
}

export const setFormDataStates = (
  formDataState: FormDataState,
  userFormData: UserFormData, 
  id: string
): void => {
  formDataState.setFormData(userFormData);
  formDataState.setOriginalFormData(userFormData);
  formDataState.setOriginalPermissionData(userFormData);
  formDataState.setIsDataSaved(true);
  formDataState.setIsPermissionSaved(true);
  formDataState.setIsUserDetailsSavedToFrontend(true);
  formDataState.setIsPermissionsSavedToFrontend(true);
  formDataState.setSavedUserId(id);
  if (formDataState.currentUserIdRef.current !== null) {
    formDataState.currentUserIdRef.current = id;
  }
};

export const compareObjects = (obj1: any, obj2: any): boolean => {
  return JSON.stringify(obj1) !== JSON.stringify(obj2);
};

// Helper function to compare arrays in an order-insensitive way (from incoming branch)
// Uses Set-based comparison which is more efficient than sorting
const arraysEqual = (arr1: any[] | null | undefined, arr2: any[] | null | undefined): boolean => {
  // Handle null/undefined cases
  if (!arr1 && !arr2) return true;
  if (!arr1 || !arr2) return false;
  
  // Compare lengths
  if (arr1.length !== arr2.length) return false;
  
  // Create sets for order-insensitive comparison
  const set1 = new Set(arr1);
  const set2 = new Set(arr2);
  
  // Check if sets have the same size and all elements match
  if (set1.size !== set2.size) return false;
  for (const item of set1) {
    if (!set2.has(item)) return false;
  }
  return true;
};

// Helper function to compare permissions objects properly
// Only compares actual permission changes (enabledModules, selectedPermissions)
// Does not compare navigation state (activeModule, activeSubmodule) as those are not considered "changes"
// Merged from both branches: uses arraysEqual (Set-based) from incoming branch for efficiency
// Returns true if permissions are different (has changes), false if they're the same (no changes)
const comparePermissionsObjects = (perm1: UserFormData['permissions'], perm2: UserFormData['permissions']): boolean => {
  // Handle null/undefined cases - if both are null/undefined, they're the same (no changes)
  if (!perm1 && !perm2) return false;
  // If one is null/undefined and the other isn't, they're different (has changes)
  if (!perm1 || !perm2) return true;
  
  // Compare enabledModules arrays (order-insensitive)
  if (!arraysEqual(perm1.enabledModules, perm2.enabledModules)) return true;
  
  // Compare selectedPermissions arrays (order-insensitive)
  if (!arraysEqual(perm1.selectedPermissions, perm2.selectedPermissions)) return true;
  
  // Note: We intentionally do NOT compare activeModule and activeSubmodule
  // as these are navigation states, not actual permission changes
  
  // All permission fields match (no changes)
  return false;
};

// Helper function to compare a single permission field value
const comparePermissionFieldValue = (
  formValue: any,
  originalValue: any
): boolean => {
  // Handle undefined/null cases - if both are undefined/null, they're equal (no changes)
  if ((formValue === undefined || formValue === null) && (originalValue === undefined || originalValue === null)) {
    return false; // No changes
  }
  
  // Check if both are arrays - if so, use order-insensitive comparison
  if (Array.isArray(formValue) && Array.isArray(originalValue)) {
    return !arraysEqual(formValue, originalValue);
  }
  
  // If one is an array and the other isn't, they're different
  if (Array.isArray(formValue) !== Array.isArray(originalValue)) {
    return true; // Has changes
  }
  
  // Use standard comparison for non-array values
  return compareObjects(formValue, originalValue);
};

// Helper function to check if a specific field has changes
const hasFieldChanges = (
  field: string,
  formData: UserFormData,
  originalData: UserFormData
): boolean => {
  if (field === 'permissions') {
    // Use special comparison for permissions object (order-insensitive)
    return comparePermissionsObjects(
      formData.permissions,
      originalData.permissions
    );
  }
  
  // Use order-insensitive array comparison for array fields
  // This ensures arrays are compared correctly regardless of order
  const formValue = formData[field as keyof UserFormData];
  const originalValue = originalData[field as keyof UserFormData];
  
  return comparePermissionFieldValue(formValue, originalValue);
};

export const comparePermissionFields = (formData: UserFormData, originalData: UserFormData): boolean => {
  // Merged approach: loop through all fields (from incoming branch) with order-insensitive comparison for arrays
  const fields = ['regions', 'countries', 'divisions', 'groups', 'departments', 'classes', 'subClasses', 'permissions'];
  
  for (const field of fields) {
    if (hasFieldChanges(field, formData, originalData)) {
      return true;
    }
  }
  
  return false;
};

export const compareUserDetailsFields = (formData: UserFormData, originalData: UserFormData): boolean => {
  const fields = ['firstName', 'lastName', 'phoneNumber', 'role', 'department', 'emailId', 'selfReporting', 'reportingManager', 'dottedLineManager'];
  return fields.some(field => compareObjects(formData[field as keyof UserFormData], originalData[field as keyof UserFormData]));
};

export const updateFormData = (setFormData: any, updates: Partial<UserFormData>): void => {
  setFormData((prev: UserFormData) => ({ ...prev, ...updates }));
};

export const resetFormData = (setFormData: any, originalData: UserFormData, fields: (keyof UserFormData)[]): void => {
  setFormData((prev: UserFormData) => {
    const updates: Partial<UserFormData> = {};
    fields.forEach(field => {
      updates[field] = originalData[field] as any;
    });
    return { ...prev, ...updates };
  });
};

// TabPanel component
export interface TabPanelProps {
  readonly children?: React.ReactNode;
  readonly index: number;
  readonly value: number;
}

export const TabPanel: React.FC<TabPanelProps> = ({ children, value, index, ...other }) => {
  return React.createElement(
    'div',
    {
      role: 'tabpanel',
      hidden: value !== index,
      id: `user-tabpanel-${index}`,
      'aria-labelledby': `user-tab-${index}`,
      ...other
    },
    value === index && React.createElement(
      'div',
      { style: { paddingBottom: '0px', paddingTop: '0' } },
      children
    )
  );
};

// Shared function to validate submission prerequisites
export const validateSubmissionPrerequisites = (
  frontendSavedData: UserFormData | null,
  isUserDetailsSavedToFrontend: boolean,
  isPermissionsSavedToFrontend: boolean,
  setNotification: (notification: { type: 'success' | 'error' | 'warning'; message: string } | null) => void
): boolean => {
  if (!frontendSavedData || !isUserDetailsSavedToFrontend || !isPermissionsSavedToFrontend) {
    setNotification({ type: 'error', message: 'Please save both User Details and Permissions before submitting.' });
    return false;
  }
  return true;
};

// Shared function to show save confirmation message
export const showSaveConfirmationMessage = (
  setShowSaveConfirmation: (show: boolean) => void
): void => {
  setShowSaveConfirmation(true);
  setTimeout(() => setShowSaveConfirmation(false), 7500);
};

// Shared function to hide save confirmation message
export const hideSaveConfirmationMessage = (
  setShowSaveConfirmation: (show: boolean) => void
): void => {
  setShowSaveConfirmation(false);
};

// Shared function to create complete user data for API calls
export const createCompleteUserData = (
  frontendSavedData: UserFormData, 
  savedUserId: string | null, 
  operationType: 'create' | 'update'
): any => {
  const baseData = {
    firstname: frontendSavedData.firstName,
    lastname: frontendSavedData.lastName,
    phonenumber: frontendSavedData.phoneNumber,
    role: frontendSavedData.role,
    department: frontendSavedData.department,
    emailid: frontendSavedData.emailId,
    reportingmanager: frontendSavedData.selfReporting ? 'Self' : frontendSavedData.reportingManager,
    dottedorprojectmanager: frontendSavedData.selfReporting ? null : frontendSavedData.dottedLineManager,
    selfreporting: frontendSavedData.selfReporting,
    regions: frontendSavedData.regions,
    countries: frontendSavedData.countries,
    divisions: frontendSavedData.divisions,
    groups: frontendSavedData.groups,
    departments: frontendSavedData.departments,
    class: frontendSavedData.classes,
    subClass: frontendSavedData.subClasses,
    // Preserve metadata (userCustomized/sourceRole) when user has edited permissions
    // so backend can distinguish custom user permissions from role-derived defaults.
    permissions: (frontendSavedData.permissions && (frontendSavedData.permissions as any).userCustomized === true)
      ? frontendSavedData.permissions
      : normalizePermissionsForSave(frontendSavedData.permissions),
    status: 'Active',
    isenabled: true,
    id: savedUserId ?? undefined,
  };

  // Add operation-specific fields
  if (operationType === 'create') {
    return {
      ...baseData,
      createdby: 'Admin',
    };
  } else {
    return {
      ...baseData,
      lastupdatedby: 'Admin',
    };
  }
};

// Shared function to merge duplicate permissions
export const mergeDuplicatePermissions = (
  currentPermissions: ReturnType<typeof parsePermissionsData>,
  duplicatedPermissions: string[],
  duplicatedEnabledModules?: string[]
): UserFormData['permissions'] => {
  const currentEnabledModules = currentPermissions?.enabledModules ?? [];
  const currentSelectedPermissions = currentPermissions?.selectedPermissions ?? [];

  const mergedEnabledModules = new Set([
    ...currentEnabledModules,
    ...(duplicatedEnabledModules ?? [])
  ]);
  const mergedSelectedPermissions = new Set([
    ...currentSelectedPermissions,
    ...duplicatedPermissions
  ]);

  return {
    enabledModules: Array.from(mergedEnabledModules),
    selectedPermissions: Array.from(mergedSelectedPermissions),
    activeModule: currentPermissions?.activeModule ?? (Array.from(mergedEnabledModules)[0] ?? null),
    activeSubmodule: currentPermissions?.activeSubmodule ?? null
  };
};

/**
 * Shared function to handle duplicate permissions
 * Eliminates duplication between UserCreateForm, UserEditForm, and RoleForm
 * @param formData - Current form data (UserFormData or RoleFormData)
 * @param handleInputChange - Function to update form data
 * @param setFormModified - Function to mark form as modified (can be setIsFormModified, setIsPermissionsModified, or setHasPermissionChanges)
 * @returns Function that handles duplicate permissions
 */
export const createHandleDuplicatePermissions = <T extends { permissions?: any }>(
  formData: T,
  handleInputChange: (field: any, value: any) => void,
  setFormModified: () => void
) => {
  return (
    duplicatedPermissions: string[], 
    duplicatedEnabledModules?: string[]
  ) => {
    const currentPermissions = parsePermissionsData(formData.permissions);
    const updatedPermissions = mergeDuplicatePermissions(
      currentPermissions,
      duplicatedPermissions,
      duplicatedEnabledModules
    );
    handleInputChange('permissions', updatedPermissions);
    setFormModified();
  };
};

/**
 * Shared helper function to check if permission-related fields have any values
 * Used internally by hasFormDataValues and hasPermissionsTabValues to eliminate duplication
 * @param formData - The form data to check
 * @returns true if any permission fields have values, false if all are empty
 */
const hasPermissionFieldsValues = (formData: UserFormData): boolean => {
  return !!(
    (formData.regions && formData.regions.length > 0) ||
    (formData.countries && formData.countries.length > 0) ||
    (formData.divisions && formData.divisions.length > 0) ||
    (formData.groups && formData.groups.length > 0) ||
    (formData.departments && formData.departments.length > 0) ||
    (formData.classes && formData.classes.length > 0) ||
    (formData.subClasses && formData.subClasses.length > 0) ||
    (formData.permissions && (
      (formData.permissions.enabledModules && formData.permissions.enabledModules.length > 0) ||
      (formData.permissions.selectedPermissions && formData.permissions.selectedPermissions.length > 0)
    ))
  );
};

/**
 * Shared utility function to check if form data has any values
 * Used to determine if form is in initial empty state or has any data
 * Eliminates duplication between UserCreateForm and UserEditForm
 * @param formData - The form data to check
 * @returns true if form has any values, false if form is empty
 */
export const hasFormDataValues = (formData: UserFormData): boolean => {
  return !!(
    formData.firstName?.trim() ||
    formData.lastName?.trim() ||
    formData.emailId?.trim() ||
    formData.phoneNumber?.trim() ||
    formData.role?.trim() ||
    formData.department?.trim() ||
    hasPermissionFieldsValues(formData)
  );
};

/**
 * Shared utility function to check if permissions tab form data has any values
 * Used to determine if permissions tab is in initial empty state
 * Eliminates duplication between UserCreateForm and UserEditForm
 * @param formData - The form data to check
 * @returns true if permissions tab has any values, false if empty
 */
export const hasPermissionsTabValues = (formData: UserFormData): boolean => {
  return hasPermissionFieldsValues(formData);
};