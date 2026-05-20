import React, { useState, useMemo } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store/configureStore';
import { Box, Typography } from '@mui/material';
import MultiSelectField from 'commonApp/MultiSelectField';
import { useModulePermissions } from '../../hooks/useModulePermissions';
import PermissionsActionButtons from '../shared/PermissionsActionButtons';
import FormSection from 'commonApp/FormSection';
import { useRegionCountry } from '../../hooks/useRegionCountry';
import { 
  usePermissionState, 
  resetPermissionState, 
  checkPermissionChanges 
} from '../../utils/permissionUtils';
import { 
  getHeaderCellStyles,
  getUserFormStyles,
  COMMON_STYLES
} from './PermissionTableConstants';
import type { UserFormData } from '../../types/UserFormData';

import { CustomSortIcon } from '../shared/PermissionTableComponents';
import { createGridIcons } from '../../constants/userListConstants';
import { 
  createModuleClickHandler,
  createSubmoduleClickHandler,
  createModuleToggleHandler,
  createSelectAllPermissionsHandler,
  createPermissionToggleHandler
} from '../shared/permissionTableUtils';
import ModulesTable from '../../components/roleManagement/ModulesTable';
import SubmodulesTable from '../../components/roleManagement/SubmodulesTable';
import PermissionsTable from '../../components/roleManagement/PermissionsTable';

// Get user form styles at module level
const userFormStyles = getUserFormStyles();

// Reusable MultiSelectField wrapper to eliminate duplication
const ReusableMultiSelectField: React.FC<{
  field: string;
  config: any;
  onInputChange: (field: keyof UserFormData, value: string[]) => void;
  formData: UserFormData;
  isReadOnly?: boolean;
}> = ({ field, config, onInputChange, formData, isReadOnly = false }) => {
  if (!config) {
    console.log(`❌ No config for field: ${field}`);
    return null;
  }
  
  console.log(`🔍 MultiSelectField for ${field}:`, {
    label: config.label,
    value: config.value,
    valueType: typeof config.value,
    isArray: Array.isArray(config.value),
    valueLength: config.value?.length,
    options: config.options,
    optionsLength: config.options?.length,
    firstFewOptions: config.options?.slice(0, 3)
  });
  
  return (
    <Box sx={userFormStyles.formField}>
      <MultiSelectField
        label={config.label}
        value={config.value}
        onChange={isReadOnly ? () => {} : (values: string[]) => {
          if (field in formData) {
            onInputChange(field as keyof UserFormData, values);
          }
        }}
        options={config.options}
        placeholder={`Select ${config.label}`}
        required={true}
        width="100%"
        height="25px"
        showSelectAll={true}
        showSelectedItems={true}
        maxSelectedItemsDisplay={2}
        disabled={isReadOnly}
      />
    </Box>
  );
};


// Permissions container styles were removed (unused)



interface PermissionsTabLayoutProps {
  formData: UserFormData;
  onInputChange: (field: keyof UserFormData, value: string | boolean | string[] | UserFormData['permissions']) => void;
  resetTrigger?: number; // Increment this to trigger a reset
  saveTrigger?: number; // Increment this to mark current permissions as saved
  isReadOnly?: boolean; // For read-only mode (applies to User Access Scope dropdowns)
  isPermissionTableReadOnly?: boolean; // For read-only mode on Permission table only
  includeDisabledModules?: boolean;
  onDuplicateClick?: () => void; // Callback when duplicate button is clicked
  onPermissionChanges?: (hasChanges: boolean) => void; // Callback to notify parent about permission changes
}

// Helper function to compute initial permission state - reduces cognitive complexity
const computeInitialPermissionState = (
  modulesData: Record<string, any> | null,
  existingPermissions: UserFormData['permissions'],
  rolePermissions?: { enabledModules?: string[]; selectedPermissions?: string[] } | null
): { enabled: Set<string>; selected: Set<string> } => {
  if (!modulesData || Object.keys(modulesData).length === 0) {
    return { enabled: new Set<string>(), selected: new Set<string>() };
  }

  const moduleKeys = Object.keys(modulesData);
  // Treat explicitly user-customized permissions as "existing" even if arrays are empty
  const hasCustomized = existingPermissions?.userCustomized === true;
  const hasExistingPermissions = hasCustomized || (
    Array.isArray(existingPermissions?.enabledModules) && existingPermissions.enabledModules.length > 0
    && Array.isArray(existingPermissions?.selectedPermissions) && existingPermissions.selectedPermissions.length > 0
  );
  if (hasExistingPermissions) {
    return {
      enabled: new Set(existingPermissions.enabledModules ?? []),
      selected: new Set(existingPermissions.selectedPermissions ?? [])
    };
  }

  // If rolePermissions present, enable only those modules that exist in modulesData
  if (rolePermissions && Array.isArray(rolePermissions.enabledModules)) {
    const enabledSet = new Set<string>(rolePermissions.enabledModules.filter(m => moduleKeys.includes(m)));

    // selectedPermissions initialization is empty here; auto-selection handled in effect
    return {
      enabled: enabledSet,
      selected: new Set<string>()
    };
  }

  return {
    enabled: new Set(moduleKeys),
    selected: new Set<string>()
  };
};

// Helper function to check if state has changed - reduces cognitive complexity
const hasStateChanged = (
  current: Set<string>,
  newState: Set<string>
): boolean => {
  if (current.size !== newState.size) return true;
  return !Array.from(newState).every(key => current.has(key));
};

// Helper function to check if component should render - reduces cognitive complexity
const shouldRenderComponent = (
  loading: boolean,
  error: any,
  modulesData: Record<string, any> | null,
  hasInitialized: boolean
): boolean => {
  if (loading) return false;
  if (error) return false;
  if (!modulesData || Object.keys(modulesData).length === 0) return false;
  if (!hasInitialized) return false;
  return true;
};

// Helper function to build available permission keys from modules data
const buildAvailablePermissionKeys = (modulesData: Record<string, any>): Set<string> => {
  const availableKeys = new Set<string>();
  Object.entries(modulesData).forEach(([, modData]: [string, any]) => {
    if (!modData?.submodules) return;
    Object.entries(modData.submodules).forEach(([, perms]: [string, any]) => {
      if (!Array.isArray(perms)) return;
      perms.forEach((p: any) => {
        const k = typeof p === 'string' ? p : (p?.key ?? p);
        if (k) availableKeys.add(String(k));
      });
    });
  });
  return availableKeys;
};

// Helper function to match role permissions with available keys
const matchRolePermissionsToAvailableKeys = (
  roleSelectedPermissions: string[],
  availableKeys: Set<string>
): Set<string> => {
  const toSelect = new Set<string>();
  const normalize = (s: string) => String(s ?? '').toUpperCase().replace(/\s+/g, '_');

  roleSelectedPermissions.forEach(rp => {
    const rpStr = String(rp);
    const rpNorm = normalize(rpStr);

    for (const avail of Array.from(availableKeys)) {
      const availNorm = normalize(avail);
      if (avail === rpStr || availNorm === rpNorm) {
        toSelect.add(avail);
        break;
      }
      // also consider module prefixed forms
      if (availNorm.endsWith(`_${rpNorm}`) || availNorm.includes(`_${rpNorm}_`)) {
        toSelect.add(avail);
        break;
      }
    }
  });

  return toSelect;
};

// Helper function to calculate similarity ratio between two sets of modules
const calculateModuleSimilarity = (
  existingEnabled: Set<string>,
  roleEnabledArray: string[]
): number => {
  const commonModules = roleEnabledArray.filter((m: string) => existingEnabled.has(m));
  return roleEnabledArray.length > 0 ? commonModules.length / roleEnabledArray.length : 0;
};

// Helper function to determine if permissions should be preserved for legacy data
const shouldPreserveLegacyPermissions = (
  hasExistingPermissions: boolean,
  rolePermissions: { enabledModules?: string[] } | null,
  formData: UserFormData
): boolean => {
  if (!rolePermissions) {
    // No rolePermissions available to compare, but we have existing permissions
    return hasExistingPermissions;
  }

  if (!formData.permissions?.enabledModules) {
    return false;
  }

  const existingEnabled = new Set(formData.permissions.enabledModules);
  const roleEnabledArray = (rolePermissions.enabledModules ?? [])
    .filter((m: any): m is string => typeof m === 'string');
  
  const similarityRatio = calculateModuleSimilarity(existingEnabled, roleEnabledArray);
  
  // If at least 70% of role's modules are in existing permissions, consider them compatible
  return similarityRatio >= 0.7;
};

// Helper function to check if permissions should be preserved on first application
const shouldPreservePermissionsOnFirstApplication = (
  hasExistingPermissions: boolean,
  formData: UserFormData,
  currentRole: string | null,
  rolePermissions: { enabledModules?: string[] } | null
): boolean => {
  const sourceRole = formData.permissions?.sourceRole;

  // If permissions were explicitly customized by the user previously,
  // preserve them even if enabledModules is empty (user may have toggled OFF all modules).
  if (formData.permissions?.userCustomized === true) {
    return true;
  }

  if (!hasExistingPermissions) {
    return false; // No existing permissions and not customized - apply role
  }
  
  // CRITICAL: If sourceRole differs from currentRole, ALWAYS apply new role
  if (sourceRole !== undefined && sourceRole !== currentRole) {
    return false; // Apply new role
  }
  
  // Permissions claim to be from current role - preserve them
  if (sourceRole === currentRole) {
    return true;
  }
  
  // sourceRole is undefined (legacy data) - check similarity
  return shouldPreserveLegacyPermissions(hasExistingPermissions, rolePermissions, formData);
};

// Helper function to apply role permissions to state
const applyRolePermissionsToState = (
  modulesData: Record<string, any>,
  rolePermissions: { enabledModules: string[]; selectedPermissions?: string[] },
  currentRole: string | null,
  setEnabledModules: (value: Set<string>) => void,
  setSelectedPermissions: (value: Set<string>) => void,
  setInitialPermissionState: (value: any) => void,
  onInputChange?: (field: keyof UserFormData, value: any) => void
) => {
  // Compute enabled modules intersection with available modules
  const availableModuleKeys = Object.keys(modulesData);
  const enabledSet = new Set<string>(rolePermissions.enabledModules.filter((m: string) => availableModuleKeys.includes(m)));

  // Compute selected permissions that exist in available keys
  const availableKeys = buildAvailablePermissionKeys(modulesData);
  const toSelect = matchRolePermissionsToAvailableKeys(rolePermissions.selectedPermissions ?? [], availableKeys);

  // Apply to state and parent
  setEnabledModules(enabledSet);
  setSelectedPermissions(toSelect);

  if (typeof onInputChange === 'function') {
    onInputChange('permissions', {
      enabledModules: Array.from(enabledSet).slice().sort((a, b) => a.localeCompare(b)),
      selectedPermissions: Array.from(toSelect).slice().sort((a, b) => a.localeCompare(b)),
      activeModule: null,
      activeSubmodule: null,
      sourceRole: currentRole ?? undefined,
      userCustomized: false
    });
  }

  // Update initialPermissionState baseline
  setInitialPermissionState({
    enabledModules: new Set(enabledSet),
    selectedPermissions: new Set(toSelect),
    activeModule: null,
    activeSubmodule: null
  });
};

const PermissionsTabLayout: React.FC<PermissionsTabLayoutProps> = ({
  formData,
  onInputChange,
  resetTrigger,
  saveTrigger,
  isReadOnly = false,
  isPermissionTableReadOnly = false,
  includeDisabledModules = false,
  onDuplicateClick,
  onPermissionChanges
}) => {
  console.log('🚀 PermissionsTabLayout received formData:', {
    regions: formData.regions,
    countries: formData.countries,
    divisions: formData.divisions,
    groups: formData.groups,
    departments: formData.departments,
    classes: formData.classes,
    subClasses: formData.subClasses,
    regionsLength: formData.regions?.length,
    countriesLength: formData.countries?.length,
    divisionsLength: formData.divisions?.length,
    groupsLength: formData.groups?.length
  });
  
  // Guarded onInputChange: avoid emitting redundant identical permissions payloads
  const guardedOnInputChange = React.useCallback((field: keyof UserFormData, value: any) => {
    if (!onInputChange) return;
    try {
      if (field === 'permissions') {
        const current = formData.permissions || {};
        const normalize = (p: any) => ({
          enabledModules: Array.isArray(p?.enabledModules) ? [...p.enabledModules].slice().sort((a: any, b: any) => String(a).localeCompare(String(b))) : [],
          selectedPermissions: Array.isArray(p?.selectedPermissions) ? [...p.selectedPermissions].slice().sort((a: any, b: any) => String(a).localeCompare(String(b))) : [],
          activeModule: p?.activeModule ?? null,
          activeSubmodule: p?.activeSubmodule ?? null,
          sourceRole: p?.sourceRole ?? undefined,
          userCustomized: p?.userCustomized ?? undefined
        });
        const a = JSON.stringify(normalize(current));
        const b = JSON.stringify(normalize(value || {}));
        if (a === b) {
          // Skip redundant updates that can cause oscillation
          // Lightweight log for diagnostics
          // eslint-disable-next-line no-console
          console.log('PermissionsTabLayout: skipping redundant permissions update');
          return;
        }
        // eslint-disable-next-line no-console
        console.log('PermissionsTabLayout: emitting permissions update');
      }
    } catch (e) {
      // If normalization fails, fall back to emitting the update
      // eslint-disable-next-line no-console
      console.warn('guardedOnInputChange normalization failed, emitting update', e);
    }
    onInputChange(field, value);
  }, [onInputChange, formData.permissions]);
  // Get roles from Redux to derive role permissions when needed
  const { roles } = useSelector((state: RootState) => state.roles);

  const rolePermissions = React.useMemo(() => {
    if (!formData.role || !roles || roles.length === 0) return null;
    const role = roles.find((r: any) => r.rolename === formData.role);
    if (!role?.permissions) return null;
    let perms = role.permissions;
    if (typeof perms === 'string') {
      try { perms = JSON.parse(perms); } catch { return null; }
    }
    if (!perms || !Array.isArray(perms.enabledModules) || !Array.isArray(perms.selectedPermissions)) return null;
    return { enabledModules: perms.enabledModules, selectedPermissions: perms.selectedPermissions };
  }, [roles, formData.role]);

  // Fetch module permissions data from API (only modules with toggle_switch=true)
  const { modulesData, loading, error } = useModulePermissions();
  
  // Fetch region country data for dropdowns
  const { dropdownOptions: regionCountryOptions, loading: regionCountryLoading, error: regionCountryError } = useRegionCountry();
  
  // Sorting state
  const [sortConfig, setSortConfig] = useState<{
    key: string;
    direction: 'asc' | 'desc' | null;
  }>({ key: '', direction: null });

  const gridIcons = useMemo(() => createGridIcons(), []);

  // Helper function to compute enabled modules from current data
  const computeEnabledModules = React.useCallback(() => {
    if (modulesData && Object.keys(modulesData).length > 0) {
      const moduleKeys = Object.keys(modulesData);
      const existingPermissions = formData.permissions;
      
      if (existingPermissions?.enabledModules && existingPermissions?.selectedPermissions) {
        // User has existing permissions - use those
        return new Set(existingPermissions.enabledModules);
      } else {
        // No existing permissions - initialize with modules enabled from role if available
        if (rolePermissions && Array.isArray(rolePermissions.enabledModules)) {
          // If caller requested to include disabled modules (view mode), show all modules
          if (includeDisabledModules) {
            return new Set(moduleKeys);
          }
          return new Set(rolePermissions.enabledModules.filter(m => moduleKeys.includes(m)));
        }
        return new Set(moduleKeys);
      }
    }
    return new Set<string>();
  }, [modulesData, formData.permissions]);

  // Helper function to compute selected permissions from current data
  const computeSelectedPermissions = React.useCallback(() => {
    const existingPermissions = formData.permissions;
    if (existingPermissions?.selectedPermissions) {
      return new Set(existingPermissions.selectedPermissions);
    }
    return new Set<string>();
  }, [formData.permissions]);

  // Use ref to track if we've initialized state to prevent flicker
  // This ensures we only set state once when data is ready, not on every render
  const hasInitializedRef = React.useRef(false);
  // Track last role applied so we only react to real role changes
  const lastAppliedRoleRef = React.useRef<string | null>(null);
  // Track when a local toggle/update is in progress so we can ignore
  // incoming `formData.permissions` syncs that would otherwise cause
  // immediate re-syncs and visual flicker.
  const isUpdatingRef = React.useRef(false);
  const pendingUpdateClearRef = React.useRef<NodeJS.Timeout | null>(null);
  // Track whether user has explicitly edited permissions in THIS session
  // This is different from hasPermissionChanges which just tracks diff from initial
  const userEditedThisSessionRef = React.useRef(false);
  
  // Interactive state for modules, submodules, and permissions
  // Using usePermissionState hook for centralized state management (from HEAD)
  // This provides the same functionality as individual useState calls but in a cleaner, reusable way
  const {
    enabledModules,
    setEnabledModules,
    selectedPermissions,
    setSelectedPermissions,
    activeModule,
    setActiveModule,
    activeSubmodule,
    setActiveSubmodule,
    initialPermissionState,
    setInitialPermissionState,
    hasPermissionChanges,
    setHasPermissionChanges
  } = usePermissionState();
  
  // Initialize state ONLY ONCE when modulesData is ready
  // Use useLayoutEffect to run synchronously before browser paint, preventing flicker
  React.useLayoutEffect(() => {
    const shouldInitialize = !hasInitializedRef.current && modulesData && Object.keys(modulesData).length > 0;
    if (!shouldInitialize) return;

    const { enabled, selected } = computeInitialPermissionState(modulesData, formData.permissions, rolePermissions);
    
    // Set state synchronously before browser paint
    setEnabledModules(enabled);
    setSelectedPermissions(selected);
    
    // Capture initial state for reset functionality
    if (!initialPermissionState) {
      setInitialPermissionState({
        enabledModules: new Set(enabled),
        selectedPermissions: new Set(selected),
        activeModule: null,
        activeSubmodule: null
      });
    }
    // Ensure parent formData has the permissions object populated for the initial default
    // This prevents the scenario where the UI shows all modules enabled but the
    // parent doesn't have any permissions saved until the user interacts.
    if (typeof onInputChange === 'function') {
      // Consider userCustomized as "existing" even if arrays are empty
      const hasExistingPermissions = (formData.permissions?.userCustomized === true) || (
        Array.isArray(formData.permissions?.enabledModules) && (formData.permissions.enabledModules.length > 0)
        && Array.isArray(formData.permissions?.selectedPermissions) && (formData.permissions.selectedPermissions.length > 0)
      );
      if (!hasExistingPermissions) {
        guardedOnInputChange('permissions', {
          enabledModules: Array.from(enabled).slice().sort((a, b) => a.localeCompare(b)),
          selectedPermissions: Array.from(selected).slice().sort((a, b) => a.localeCompare(b)),
          activeModule: null,
          activeSubmodule: null,
          sourceRole: formData.role ?? undefined,
          userCustomized: false
        });
      }
    }
    
    // Mark as initialized AFTER setting state
    hasInitializedRef.current = true;
  }, [modulesData, formData.permissions, initialPermissionState]);

  // Auto-select role's selectedPermissions (only when no existing user permissions)
  React.useEffect(() => {
    if (!hasInitializedRef.current) return;
    if (!rolePermissions) return;
    if (!modulesData || Object.keys(modulesData).length === 0) return;

    // If user explicitly customized permissions, don't auto-select role permissions
    if (formData.permissions?.userCustomized === true) return;
    const hasExistingPermissions = Array.isArray(formData.permissions?.enabledModules) && (formData.permissions.enabledModules.length > 0)
      && Array.isArray(formData.permissions?.selectedPermissions) && (formData.permissions.selectedPermissions.length > 0);
    if (hasExistingPermissions) return;

    // Build set of available permission keys from modulesData
    const availableKeys = buildAvailablePermissionKeys(modulesData);

    const roleSel = Array.isArray(rolePermissions.selectedPermissions) ? rolePermissions.selectedPermissions : [];
    const toSelect = matchRolePermissionsToAvailableKeys(roleSel, availableKeys);

    if (toSelect.size > 0) {
      setSelectedPermissions(toSelect);
      if (typeof onInputChange === 'function') {
        guardedOnInputChange('permissions', {
          enabledModules: Array.from(enabledModules).slice().sort((a, b) => a.localeCompare(b)),
          selectedPermissions: Array.from(toSelect).slice().sort((a, b) => a.localeCompare(b)),
          activeModule: null,
          activeSubmodule: null,
          sourceRole: formData.role ?? undefined,
          userCustomized: false
        });
      }
      if (initialPermissionState && initialPermissionState.selectedPermissions.size === 0) {
        setInitialPermissionState({
          ...initialPermissionState,
          selectedPermissions: toSelect
        });
      }
    }
  }, [rolePermissions, modulesData, formData.permissions, enabledModules, onInputChange, initialPermissionState]);

  // When role changes, apply the new role's permissions to the UI.
  // Use metadata (sourceRole, userCustomized) to determine whether to apply or preserve permissions.
  React.useEffect(() => {
    if (!modulesData || Object.keys(modulesData).length === 0) return;
    if (!rolePermissions) return;

    const currentRole = formData.role ?? null;

    // If the user is actively editing permissions locally, don't override mid-update
    if (isUpdatingRef.current) return;

    const hasExistingPermissions = Array.isArray(formData.permissions?.enabledModules) && (formData.permissions.enabledModules.length > 0)
      && Array.isArray(formData.permissions?.selectedPermissions) && (formData.permissions.selectedPermissions.length > 0);
    const hasCustomizedPermissions = formData.permissions?.userCustomized === true;
    
    // Handle first application after component mount/remount
    if (lastAppliedRoleRef.current === null) {
      if (shouldPreservePermissionsOnFirstApplication(hasExistingPermissions, formData, currentRole, rolePermissions)) {
        // Preserve existing permissions
        lastAppliedRoleRef.current = currentRole;
        return;
      }
      // No existing permissions or should apply role - fall through
    } else {
      // Not first application - check if role actually changed
      const roleChanged = lastAppliedRoleRef.current !== currentRole;
      
      // Also check if existing permissions have a different sourceRole
      // This handles the case where role was changed in User Details tab
      const sourceRoleDiffers = (hasExistingPermissions || hasCustomizedPermissions) && 
        formData.permissions?.sourceRole !== undefined &&
        formData.permissions?.sourceRole !== currentRole;
      
      if (!roleChanged && !sourceRoleDiffers) {
        // Role didn't change AND sourceRole matches - preserve whatever permissions are present
        return;
      }
      // Role changed OR sourceRole differs - fall through to apply new role's permissions
    }
    
    // At this point: apply the role's permissions
    applyRolePermissionsToState(
      modulesData,
      rolePermissions,
      currentRole,
      setEnabledModules,
      setSelectedPermissions,
      setInitialPermissionState,
      guardedOnInputChange
    );

    // Clear the user-edited flag since we just applied a new role
    userEditedThisSessionRef.current = false;

    lastAppliedRoleRef.current = currentRole;
  }, [rolePermissions, modulesData, formData.role, formData.permissions, onInputChange, setEnabledModules, setSelectedPermissions, setInitialPermissionState]);

  // Sync state when formData.permissions changes after initial load (e.g., user edits)
  // This only runs after initial initialization to handle user changes
  React.useEffect(() => {
    if (!hasInitializedRef.current) return;
    // If we're currently initiating an update from user interaction,
    // ignore incoming `formData.permissions` updates until the update
    // settles locally. This prevents the OFF->ON->OFF flicker described.
    if (isUpdatingRef.current) return;
    
    const newEnabledModules = computeEnabledModules();
    const newSelectedPermissions = computeSelectedPermissions();
    
    const enabledChanged = hasStateChanged(enabledModules, newEnabledModules);
    const selectedChanged = hasStateChanged(selectedPermissions, newSelectedPermissions);

    // If the incoming permissions were explicitly customized by the user,
    // we must apply them even when the arrays are empty (e.g., user toggled OFF all modules).
    const incomingCustomized = formData.permissions?.userCustomized === true;

    if (enabledChanged && (newEnabledModules.size > 0 || incomingCustomized)) {
      setEnabledModules(new Set(newEnabledModules));
    }

    if (selectedChanged && (newSelectedPermissions.size > 0 || incomingCustomized)) {
      setSelectedPermissions(new Set(newSelectedPermissions));
    }
  }, [formData.permissions, computeEnabledModules, computeSelectedPermissions, enabledModules, selectedPermissions]);

  // Track changes to determine if reset button should be enabled
  React.useEffect(() => {
    if (!initialPermissionState) {
      // If initial state is not set yet, notify parent that there are no changes (from incoming branch)
      if (onPermissionChanges) {
        onPermissionChanges(false);
      }
      return;
    }

    // Use checkPermissionChanges utility function for consistent comparison (from HEAD)
    // This ensures we only consider actual permission changes, not navigation changes
    const currentState = {
      enabledModules,
      selectedPermissions,
      activeModule,
      activeSubmodule
    };

    const hasChanges = checkPermissionChanges(currentState, initialPermissionState);

    setHasPermissionChanges(hasChanges);
    
    // Notify parent component about permission changes
    if (onPermissionChanges) {
      onPermissionChanges(hasChanges);
    }
  }, [enabledModules, selectedPermissions, activeModule, activeSubmodule, initialPermissionState, onPermissionChanges]);

    // When parent indicates permissions were saved, capture current state as the new baseline
    React.useEffect(() => {
      if (typeof saveTrigger === 'number' && saveTrigger > 0 && initialPermissionState) {
        // Capture the current state as the new initial baseline
        const newInitial = {
          enabledModules: new Set(enabledModules),
          selectedPermissions: new Set(selectedPermissions),
          activeModule,
          activeSubmodule
        };
        setInitialPermissionState({
          enabledModules: new Set(newInitial.enabledModules),
          selectedPermissions: new Set(newInitial.selectedPermissions),
          activeModule: newInitial.activeModule,
          activeSubmodule: newInitial.activeSubmodule
        });

        // Reset change tracking and inform parent there's no pending changes
        setHasPermissionChanges(false);
        if (onPermissionChanges) onPermissionChanges(false);
      }
    }, [saveTrigger]);

  // Reset permission table state when resetTrigger changes
  React.useEffect(() => {
    if (resetTrigger !== undefined && resetTrigger > 0) {
      console.log('🔄 RESET TRIGGER ACTIVATED - Resetting permission table state');
      
      // Priority: Use initialPermissionState if available (captured on first load)
      // Otherwise fall back to formData.permissions (which should be reset to initial state by FormStateManager)
      if (initialPermissionState) {
        // Reset to initial loaded state - this ensures we go back to the state when data was first loaded
        console.log('🔄 RESETTING TO INITIAL LOADED STATE:', initialPermissionState);
        setEnabledModules(new Set(initialPermissionState.enabledModules));
        setSelectedPermissions(new Set(initialPermissionState.selectedPermissions));
        setActiveModule(initialPermissionState.activeModule);
        setActiveSubmodule(initialPermissionState.activeSubmodule);
      } else {
        // Fallback: Check if user has existing permissions to reset to
        const existingPermissions = formData.permissions;
        
        if (existingPermissions?.enabledModules && existingPermissions?.selectedPermissions) {
          // Reset to existing user permissions
          console.log('🔄 RESETTING TO EXISTING USER PERMISSIONS:', existingPermissions);
          setEnabledModules(new Set(existingPermissions.enabledModules));
          setSelectedPermissions(new Set(existingPermissions.selectedPermissions));
          setActiveModule(existingPermissions.activeModule);
          setActiveSubmodule(existingPermissions.activeSubmodule);
        } else {
          // No existing permissions - reset to default state
          console.log('🔄 NO EXISTING PERMISSIONS - Resetting to default state');
          setSelectedPermissions(new Set());
          setActiveModule(null);
          setActiveSubmodule(null);
          // Re-initialize enabled modules if data is available
          if (modulesData && Object.keys(modulesData).length > 0) {
            setEnabledModules(new Set(Object.keys(modulesData)));
          }
        }
      }
      
      // Reset the change tracking
      setHasPermissionChanges(false);
    }
  }, [resetTrigger, modulesData, initialPermissionState]);
  
  // Restore activeModule/activeSubmodule from formData when navigating between tabs
  React.useEffect(() => {
    const isValidPermissions = formData.permissions && typeof formData.permissions === 'object';
    if (!isValidPermissions) return;

    const permissionData = formData.permissions as {
      activeModule?: string | null;
      activeSubmodule?: string | null;
    };
    
    if (permissionData.activeModule !== undefined) {
      setActiveModule(permissionData.activeModule);
    }
    if (permissionData.activeSubmodule !== undefined) {
      setActiveSubmodule(permissionData.activeSubmodule);
    }
  }, [formData.permissions]);
  
  // Use API data for multi-select dropdowns
  const regionOptions = regionCountryOptions.regions;
  const countryOptions = regionCountryOptions.countries;
  const divisionOptions = regionCountryOptions.divisions;
  const groupOptions = regionCountryOptions.groups;
  const departmentOptions = regionCountryOptions.departments;
  const classOptions = regionCountryOptions.classes;
  const subClassOptions = regionCountryOptions.subClasses;

  // Handler functions for interactive features
  // IMPORTANT: All hooks must be called before any conditional returns
  // to ensure hooks are called in the same order on every render
  const handleModuleToggle = useMemo(
    () => createModuleToggleHandler<keyof UserFormData>({
      isReadOnly: isReadOnly || isPermissionTableReadOnly,
      enabledModules,
      selectedPermissions,
      activeModule,
      activeSubmodule,
      modulesData,
      setEnabledModules,
      setSelectedPermissions,
      setActiveModule,
      setActiveSubmodule,
      onInputChange: guardedOnInputChange,
      useAdvancedLogic: true,
      currentSourceRole: formData.permissions?.sourceRole,
      currentRole: formData.role
    }),
    [isReadOnly, isPermissionTableReadOnly, enabledModules, selectedPermissions, activeModule, activeSubmodule, modulesData, guardedOnInputChange, formData.permissions?.sourceRole, formData.role]
  );

  // Wrap the handler so we can mark local updates in-flight and ignore
  // external `formData.permissions` syncs while the update settles.
  const wrappedHandleModuleToggle = React.useCallback((module: string) => {
    if (isReadOnly || isPermissionTableReadOnly) return;
    // Mark that user has explicitly edited permissions in this session
    userEditedThisSessionRef.current = true;
    // Mark updating so effect syncs skip
    isUpdatingRef.current = true;
    // Clear any previous pending timers
    if (pendingUpdateClearRef.current) {
      clearTimeout(pendingUpdateClearRef.current as any);
      pendingUpdateClearRef.current = null;
    }

    try {
      handleModuleToggle(module);
    } finally {
      // Schedule clearing the updating flag shortly after; matching Role table behavior
      pendingUpdateClearRef.current = setTimeout(() => {
        isUpdatingRef.current = false;
        pendingUpdateClearRef.current = null;
      }, 120);
    }
  }, [handleModuleToggle, isReadOnly, isPermissionTableReadOnly]);

  // (removed unused moduleToggleHandlers to reduce clutter)

  const handleModuleClick = useMemo(
    () => createModuleClickHandler(isReadOnly || isPermissionTableReadOnly, enabledModules, setActiveModule, setActiveSubmodule, false),
    [isReadOnly, isPermissionTableReadOnly, enabledModules]
  );

  const handleSubmoduleClick = useMemo(
    () => createSubmoduleClickHandler(isReadOnly || isPermissionTableReadOnly, enabledModules, setActiveModule, setActiveSubmodule, false),
    [isReadOnly, isPermissionTableReadOnly, enabledModules]
  );

  const handleSelectAllPermissions = useMemo(
    () => createSelectAllPermissionsHandler<keyof UserFormData>({
      isReadOnly: isReadOnly || isPermissionTableReadOnly,
      modulesData,
      enabledModules,
      activeModule,
      activeSubmodule,
      setSelectedPermissions,
      onInputChange: guardedOnInputChange,
      useStrictCheck: true,
      sourceRole: formData.permissions?.sourceRole ?? formData.role
    }),
    [isReadOnly, isPermissionTableReadOnly, modulesData, enabledModules, activeModule, activeSubmodule, guardedOnInputChange, formData.permissions?.sourceRole, formData.role]
  );

  // Wrap select all handler to track user edits
  const wrappedHandleSelectAllPermissions = React.useCallback((module: string, submodule: string) => {
    if (isReadOnly) return;
    // Mark that user has explicitly edited permissions in this session
    userEditedThisSessionRef.current = true;
    handleSelectAllPermissions(module, submodule);
  }, [handleSelectAllPermissions, isReadOnly]);

  const handlePermissionToggle = useMemo(
    () => createPermissionToggleHandler<keyof UserFormData>(
      isReadOnly || isPermissionTableReadOnly,
      enabledModules,
      activeModule,
      activeSubmodule,
      setSelectedPermissions,
      guardedOnInputChange,
      formData.permissions?.sourceRole ?? formData.role
    ),
    [isReadOnly, isPermissionTableReadOnly, enabledModules, activeModule, activeSubmodule, guardedOnInputChange, formData.permissions?.sourceRole, formData.role]
  );

  // Wrap permission toggle handler to track user edits
  const wrappedHandlePermissionToggle = React.useCallback((module: string, submodule: string, permission: string) => {
    if (isReadOnly) return;
    // Mark that user has explicitly edited permissions in this session
    userEditedThisSessionRef.current = true;
    // Mark updating so incoming formData.permissions syncs are ignored briefly
    isUpdatingRef.current = true;
    if (pendingUpdateClearRef.current) {
      clearTimeout(pendingUpdateClearRef.current as any);
      pendingUpdateClearRef.current = null;
    }

    try {
      handlePermissionToggle(module, submodule, permission);
    } finally {
      pendingUpdateClearRef.current = setTimeout(() => {
        isUpdatingRef.current = false;
        pendingUpdateClearRef.current = null;
      }, 120);
    }
  }, [handlePermissionToggle, isReadOnly]);

  // (removed unused isValidActiveModule helper)
  // Calculate dynamic height and row count based on number of modules (min 3 rows, max 6 rows)
  const { dynamicTableHeight, dynamicRowCount } = useMemo(() => {
    const moduleCount = modulesData ? Object.keys(modulesData).length : 0;
    const ROW_HEIGHT = 42; // Height of each row in pixels
    const MIN_ROWS = 3;
    const MAX_ROWS = 6;
    
    // Calculate rows to display: minimum 3, maximum 6
    const rowsToDisplay = Math.min(Math.max(MIN_ROWS, moduleCount), MAX_ROWS);
    return {
      dynamicTableHeight: `${rowsToDisplay * ROW_HEIGHT}px`,
      dynamicRowCount: rowsToDisplay
    };
  }, [modulesData]);

  // Automatically clear activeModule and activeSubmodule if activeModule becomes invalid
  // This ensures that even during state transitions, we never have an invalid activeModule
  // which could cause flicker in the Submodule column
  React.useEffect(() => {
    if (activeModule !== null && !enabledModules.has(activeModule)) {
      // Active module is no longer enabled, clear it immediately to prevent flicker
      setActiveModule(null);
      setActiveSubmodule(null);
    }
  }, [activeModule, enabledModules, setActiveModule, setActiveSubmodule]);

  // Handle loading/error/initialization states - don't render until ready
  // This prevents rendering until data is ready, eliminating visual shifts (from incoming branch)
  // NOTE: This must come AFTER all hooks to ensure hooks are called in the same order on every render
  if (!shouldRenderComponent(loading, error, modulesData, hasInitializedRef.current)) {
    return null;
  }

  // Handle loading, error, or no data state - return empty
  if (loading || error || !modulesData || Object.keys(modulesData).length === 0) {
    return null;
  }

  // Helper function to get dropdown configuration
  const getDropdownConfig = (field: string) => {
    const configs = {
      regions: { label: 'Region', options: regionOptions, value: formData.regions },
      countries: { label: 'Country', options: countryOptions, value: formData.countries },
      divisions: { label: 'Division', options: divisionOptions, value: formData.divisions },
      groups: { label: 'Group', options: groupOptions, value: formData.groups },
      departments: { label: 'Department', options: departmentOptions, value: formData.departments },
      classes: { label: 'Class', options: classOptions, value: formData.classes },
      subClasses: { label: 'Sub Class', options: subClassOptions, value: formData.subClasses }
    };
    
    const config = configs[field as keyof typeof configs] || null;
    console.log(`🔍 Dropdown config for ${field}:`, {
      label: config?.label,
      value: config?.value,
      valueType: typeof config?.value,
      isArray: Array.isArray(config?.value),
      valueLength: config?.value?.length,
      options: config?.options,
      optionsLength: config?.options?.length,
      firstFewOptions: config?.options?.slice(0, 3)
    });
    
    // Return config if available, otherwise return null
    return config;
  };

  // Sorting functions
  const handleSort = (key: string) => {
    let direction: 'asc' | 'desc' | null = 'asc';
    
    if (sortConfig.key === key) {
      if (sortConfig.direction === 'asc') {
        direction = 'desc';
      } else if (sortConfig.direction === 'desc') {
        direction = null;
      }
    }
    
    setSortConfig({ key, direction });
  };
  const getSortIcon = (columnKey: string) => {
    const html = (() => {
      if (sortConfig.key !== columnKey) return gridIcons.sortUnSort;
      if (sortConfig.direction === 'asc') return gridIcons.sortAscending;
      if (sortConfig.direction === 'desc') return gridIcons.sortDescending;
      return gridIcons.sortUnSort;
    })();

    return <Box component="span" dangerouslySetInnerHTML={{ __html: html }} />;
  };
  return (
    <Box sx={userFormStyles.scrollableContainer}>
      
      {/* User Access Scope Section */}
      <Box sx={{ mb: 1, mt: -0.5 }}>
        <FormSection title="User Access Scope" marginBottom={0}>
          <Typography 
            sx={{
              fontFamily: "'InterTight-Regular', 'Inter Tight', sans-serif",
              fontWeight: 400,
              fontStyle: 'normal',
              fontSize: '12px',
              color: '#5F6368',
              textAlign: 'left',
              mt: 0,
              mb: 0
            }}
          >
            Configure the data access by selecting the required fields.
          </Typography>
        </FormSection>
      </Box>
        
      {/* Dynamic Multi-select Dropdowns - First Row: 4 dropdowns */}
      {(() => {
        if (regionCountryLoading) {
          return null;
        }
        
        if (regionCountryError) {
          return (
            <Box sx={{ p: 2, pt: -1, textAlign: 'center' }}>
              <Typography color="error">Error loading dropdown data: {regionCountryError}</Typography>
            </Box>
          );
        }
        
        // Define the dropdowns for the Permission Tab
        const permissionDropdowns = ['regions', 'countries', 'divisions', 'groups', 'departments', 'classes', 'subClasses'];
        const firstRowDropdowns = permissionDropdowns.slice(0, 4); // 4 dropdowns in first row
        const secondRowDropdowns = permissionDropdowns.slice(4, 7); // 3 dropdowns in second row
        
        return (
          <>
            {/* First Row: 4 dropdowns (Regions, Countries, Divisions, Groups) */}
            <Box sx={{ ...userFormStyles.formRow, mb: 1.75}}>
              {firstRowDropdowns.map((field) => {
                const config = getDropdownConfig(field);
                return (
                  <ReusableMultiSelectField
                    key={field}
                    field={field}
                    config={config}
                      onInputChange={guardedOnInputChange}
                    formData={formData}
                    isReadOnly={isReadOnly}
                  />
                );
              })}
            </Box>
            
            {/* Second Row: 3 dropdowns (Departments, Classes, Sub Classes) */}
            <Box sx={{ ...userFormStyles.formRow, mb: 1.75 }}>
              {secondRowDropdowns.map((field) => {
                const config = getDropdownConfig(field);
                return (
                  <ReusableMultiSelectField
                    key={field}
                    field={field}
                    config={config}
                      onInputChange={guardedOnInputChange}
                    formData={formData}
                    isReadOnly={isReadOnly}
                  />
                );
              })}
              {/* Add empty space for the 4th position in second row */}
              <Box sx={userFormStyles.formField} />
            </Box>
          </>
        );
      })()}
        
      {/* Horizontal Divider */}
      <Box sx={{
        width: '100%',
        height: '1px',
        background: 'repeating-linear-gradient(to right, transparent, transparent 4px, #e0e0e0 4px, #e0e0e0 8px)',
        margin: '18px 0',
        flexShrink: 0,
        marginLeft: '-3px',
        marginRight: '0px',
        alignSelf: 'stretch'
      }} />

      {/* Permissions Section with Action Buttons */}
      <Box sx={{ mb: 2 }}>
        <Box sx={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'flex-start',
          mb: 1,
          flexWrap: 'wrap',
          gap: 1,
          '@media (max-width: 768px)': {
            flexDirection: 'column',
            alignItems: 'flex-start'
          }
                      }}>
          {/* Permissions section header using shared FormSection */}
          <FormSection title="Permissions" marginBottom={0}>
            <Typography
              sx={{
                fontFamily: "'InterTight-Regular', 'Inter Tight', sans-serif",
                fontWeight: 400,
                fontStyle: 'normal',
                fontSize: '12px',
                color: '#5F6368',
                textAlign: 'left',
                mt: 0,
                mb: 0
              }}
            >
              {isReadOnly
                ? 'Modules and permissions currently enabled.'
                : 'Please select the modules and permissions you want to enable for this user.'}
            </Typography>
          </FormSection>
          
          {/* Action Buttons - Top Right */}
          {/* Using PermissionsActionButtons component from HEAD for cleaner code organization */}
          {/* Enhanced onReset callback includes onPermissionChanges notification from incoming branch */}
          <PermissionsActionButtons
            isReadOnly={isReadOnly || isPermissionTableReadOnly}
            hasPermissionChanges={hasPermissionChanges}
            onReset={() => {
              // Use resetPermissionState utility function (from HEAD)
              resetPermissionState({
                initialPermissionState,
                setEnabledModules,
                setSelectedPermissions,
                setActiveModule,
                setActiveSubmodule,
                setHasPermissionChanges,
                onInputChange: guardedOnInputChange
              });
              
              // Notify parent that changes have been reverted (from incoming branch)
              if (onPermissionChanges) {
                onPermissionChanges(false);
              }
            }}
            onDuplicate={onDuplicateClick}
            showSortButton={true}
            SortIcon={CustomSortIcon}
          />
        </Box>
      </Box>
      {/* Permissions Table - use role AG Grid components wired to the existing permission state */}
      <Box sx={{
        border: '1px solid rgb(241 241 239)',
        borderRadius: '0px',
        backgroundColor: '#fff',
        overflow: 'hidden',
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        flex: '0 0 auto'
      }}>
        {/* Unified table header (Modules / Sub Module / Permissions) */}
        <Box sx={{ display: 'flex', backgroundColor: '#f8f9fa', borderBottom: 'none' }}>
          <Box
            component="button"
            sx={{
              ...getHeaderCellStyles('360px'),
              position: 'relative',
              pr: '28px',
              cursor: 'pointer'
            }}
            onClick={() => handleSort('modules')}
            tabIndex={0}
          >
            <Box component="span" sx={{ fontWeight: COMMON_STYLES.headerFontWeight }}>Modules</Box>
            <Box component="span" sx={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)' }}>
              {getSortIcon('modules')}
            </Box>
          </Box>

          <Box
            component="button"
            sx={{
              ...getHeaderCellStyles('320px'),
              position: 'relative',
              pr: '28px',
              cursor: 'pointer'
            }}
            onClick={() => handleSort('subModule')}
            tabIndex={0}
          >
            <Box component="span" sx={{ fontWeight: COMMON_STYLES.headerFontWeight }}>Sub Module</Box>
            <Box component="span" sx={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)' }}>
              {getSortIcon('subModule')}
            </Box>
          </Box>

          <Box
            component="button"
            sx={{
              ...getHeaderCellStyles('flex: 1', true),
              position: 'relative',
              pr: '28px',
              cursor: 'pointer'
            }}
            onClick={() => handleSort('permissions')}
            tabIndex={0}
          >
            <Box component="span" sx={{ fontWeight: COMMON_STYLES.headerFontWeight }}>Permissions</Box>
            <Box component="span" sx={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)' }}>
              {getSortIcon('permissions')}
            </Box>
          </Box>
        </Box>

        <Box sx={{
          display: 'flex',
          height: dynamicTableHeight,
          width: '100%',
          maxWidth: '100%',
          overflow: 'hidden',
          boxSizing: 'border-box',
          // Remove AG Grid hairlines so header appears seamless like Role table
          '& .ag-root, & .ag-root-wrapper, & .ag-root-wrapper-body': {
            border: '0 !important',
            boxShadow: 'none !important'
          },
          '& .ag-header, & .ag-column-headers, & .ag-header-cell, & .ag-header-cell-label, & .ag-header-viewport': {
            borderBottom: '0 !important',
            boxShadow: 'none !important',
            backgroundColor: 'transparent !important'
          },
          '& .ag-center-cols-container .ag-row:first-of-type .ag-cell, & .ag-body-viewport .ag-row:first-of-type .ag-cell': {
            borderTop: '0 !important'
          },
          '& .ag-root-wrapper::before, & .ag-root-wrapper::after, & .ag-header::before, & .ag-header::after': {
            display: 'none !important'
          }
        }}>
          {/* Modules AG Grid */}
          <ModulesTable
            modules={modulesData ? Object.keys(modulesData).map(m => ({ name: m, isEnabled: enabledModules.has(m), isActive: activeModule === m })) : []}
            onModuleClick={(moduleName: string) => handleModuleClick(moduleName)}
            onModuleToggle={(moduleName: string) => wrappedHandleModuleToggle(moduleName)}
            isReadOnly={isReadOnly || isPermissionTableReadOnly}
            tableHeight={dynamicTableHeight}
            minRows={dynamicRowCount}
            noOuterBorder
          />

          {/* Submodules AG Grid */}
          <SubmodulesTable
            submodules={((): Array<{ name: string; isActive: boolean }> => {
              if (!activeModule || !modulesData) return [];
              const moduleKey = Object.keys(modulesData).find(k => k.toLowerCase().trim() === activeModule.toLowerCase().trim()) ?? activeModule;
              const submods = modulesData[moduleKey]?.submodules ? Object.keys(modulesData[moduleKey].submodules) : [];
              return submods.map((s: string) => ({ name: s, isActive: activeSubmodule === `${moduleKey}-${s}` }));
            })()}
            moduleName={activeModule ?? null}
            onSubmoduleClick={(moduleName: string | null, submoduleName: string) => handleSubmoduleClick(moduleName ?? '', submoduleName)}
            tableHeight={dynamicTableHeight}
            minRows={dynamicRowCount}
            noOuterBorder
          />

          {/* Permissions AG Grid */}
          <PermissionsTable
            permissions={((): Array<any> => {
              if (!activeSubmodule || !modulesData) return [];
              const hyphenIndex = activeSubmodule.indexOf('-');
              if (hyphenIndex === -1) return [];
              const activeModuleNameRaw = activeSubmodule.substring(0, hyphenIndex);
              const activeSubmoduleNameRaw = activeSubmodule.substring(hyphenIndex + 1);

              const moduleKey = Object.keys(modulesData).find(k => k.toLowerCase().trim() === activeModuleNameRaw.toLowerCase().trim());
              if (!moduleKey) return [];

              const permissions = modulesData[moduleKey]?.submodules?.[activeSubmoduleNameRaw] ?? [];
              if (!Array.isArray(permissions)) return [];

              const key = `${moduleKey}-${activeSubmoduleNameRaw}`;

              // Compute select-all state and individual rows
              const permissionKeys = permissions.map((p: any) => (typeof p === 'string' ? p : (p.key ?? p)));
              const currentPermissions = permissionKeys.filter((k: string) => selectedPermissions.has(k));
              const isAllSelected = currentPermissions.length === permissionKeys.length && permissionKeys.length > 0;

              const result: any[] = [];
              if (permissionKeys.length > 0) {
                result.push({ id: `${key}-select-all`, key: 'select-all', name: 'Select All', isSelected: isAllSelected, isSelectAll: true });
              }

              permissions.forEach((permission: any) => {
                const permKey = typeof permission === 'string' ? permission : (permission.key || permission);
                const permLabel = typeof permission === 'string' ? permission : (permission.label || permission.key || permission);
                result.push({ id: `${key}-${permKey}`, key: permKey, name: permLabel, isSelected: selectedPermissions.has(permKey) });
              });

              return result;
            })()}
            onPermissionToggle={(permissionKey: string) => {
              if (!activeSubmodule) return;
              const hyphenIndex = activeSubmodule.indexOf('-');
              if (hyphenIndex === -1) return;
              const moduleKey = activeSubmodule.substring(0, hyphenIndex);
              const submoduleKey = activeSubmodule.substring(hyphenIndex + 1);
              wrappedHandlePermissionToggle(moduleKey, submoduleKey, permissionKey);
            }}
            onSelectAllToggle={() => {
              if (!activeSubmodule) return;
              const hyphenIndex = activeSubmodule.indexOf('-');
              if (hyphenIndex === -1) return;
              const moduleKey = activeSubmodule.substring(0, hyphenIndex);
              const submoduleKey = activeSubmodule.substring(hyphenIndex + 1);
              wrappedHandleSelectAllPermissions(moduleKey, submoduleKey);
            }}
            isReadOnly={isPermissionTableReadOnly}
            tableHeight={dynamicTableHeight}
            minRows={dynamicRowCount}
            isModuleEnabled={activeModule ? enabledModules.has(activeModule) : false}
            scopeKey={activeSubmodule}
            noOuterBorder
          />
        </Box>
      </Box>
    </Box>
  );
};

export default PermissionsTabLayout;
