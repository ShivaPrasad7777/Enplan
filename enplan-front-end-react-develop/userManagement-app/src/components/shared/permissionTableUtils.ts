/**
 * Utility functions for permission tables
 */

/**
 * Compare two sets for equality
 */
export function setsEqual<T>(set1: Set<T>, set2: Set<T>): boolean {
  if (set1.size !== set2.size) return false;
  for (const item of set1) {
    if (!set2.has(item)) return false;
  }
  return true;
}

/**
 * Get current permissions for a specific submodule
 */
export function getCurrentPermissions(
  selectedPermissions: Set<string>,
  key: string
): string[] {
  return Array.from(selectedPermissions).filter(perm => perm.startsWith(`${key}-`));
}

/**
 * Check if all permissions are selected for a submodule
 */
export function isAllPermissionsSelected(
  currentPermissions: string[],
  allPermissions: string[]
): boolean {
  return currentPermissions.length === allPermissions.length && allPermissions.length > 0;
}

/**
 * Build permission data object for form updates
 */
export function buildPermissionData(
  enabledModules: Set<string>,
  selectedPermissions: Set<string>,
  activeModule: string | null,
  activeSubmodule: string | null,
  metadata?: {
    sourceRole?: string | null;
    userCustomized?: boolean;
  }
): {
  enabledModules: string[];
  selectedPermissions: string[];
  activeModule: string | null;
  activeSubmodule: string | null;
  sourceRole?: string | null;
  userCustomized?: boolean;
} {
  const baseData = {
    enabledModules: Array.from(enabledModules).slice().sort((a, b) => a.localeCompare(b)),
    selectedPermissions: Array.from(selectedPermissions).slice().sort((a, b) => a.localeCompare(b)),
    activeModule,
    activeSubmodule
  };
  
  // Include metadata if provided
  if (metadata) {
    return {
      ...baseData,
      sourceRole: metadata.sourceRole,
      userCustomized: metadata.userCustomized
    };
  }
  
  return baseData;
}

/**
 * Toggle permission in set and return updated set with permission data
 */
export function togglePermissionInSet<T extends string = string>(
  selectedPermissions: Set<string>,
  key: string,
  enabledModules: Set<string>,
  activeModule: string | null,
  activeSubmodule: string | null,
  onInputChange?: (field: T, value: any) => void,
  sourceRole?: string
): Set<string> {
  const newSet = new Set(selectedPermissions);
  if (newSet.has(key)) {
    newSet.delete(key);
  } else {
    newSet.add(key);
  }

  if (onInputChange) {
    const permissionData = buildPermissionData(
      enabledModules,
      newSet,
      activeModule,
      activeSubmodule,
      { 
        userCustomized: true, // User explicitly toggled permission
        sourceRole: sourceRole ?? undefined // Preserve sourceRole
      }
    );
    onInputChange('permissions' as T, permissionData);
  }

  return newSet;
}

/**
 * Select or deselect all permissions for a submodule
 * @param allPermissions - Array of permission objects with { key, label } structure
 */
export function toggleAllPermissionsForSubmodule<T extends string = string>(
  selectedPermissions: Set<string>,
  allPermissions: any[],
  enabledModules: Set<string>,
  activeModule: string | null,
  activeSubmodule: string | null,
  onInputChange?: (field: T, value: any) => void,
  sourceRole?: string
): Set<string> {
  // Extract permission keys from permission objects
  const permissionKeys = allPermissions.map((p: any) => 
    typeof p === 'object' && p.key ? p.key : p
  );
  
  const currentPermissions = Array.from(selectedPermissions).filter(perm => 
    permissionKeys.includes(perm)
  );
  
  const shouldSelectAll = currentPermissions.length < permissionKeys.length;
  const newSet = new Set(selectedPermissions);

  permissionKeys.forEach((permKey: string) => {
    if (shouldSelectAll) {
      newSet.add(permKey);
    } else {
      newSet.delete(permKey);
    }
  });

  if (onInputChange) {
    const permissionData = buildPermissionData(
      enabledModules,
      newSet,
      activeModule,
      activeSubmodule,
      { 
        userCustomized: true, // User explicitly toggled select all
        sourceRole: sourceRole ?? undefined // Preserve sourceRole
      }
    );
    onInputChange('permissions' as T, permissionData);
  }

  return newSet;
}

/**
 * Remove all permissions for a module
 * Updated to handle permission objects with { key, label } structure
 */
export function removeModulePermissions(
  module: string,
  currentPerms: Set<string>,
  modulesData: any
): Set<string> {
  const updatedPerms = new Set(currentPerms);
  const moduleData = modulesData?.[module];
  if (!moduleData?.submodules) {
    return updatedPerms;
  }

  Object.entries(moduleData.submodules).forEach(([_submoduleName, perms]) => {
    if (Array.isArray(perms)) {
      perms.forEach((perm: any) => {
        // Extract key from permission object, or use perm directly if it's a string
        const permKey = typeof perm === 'object' && perm.key ? perm.key : perm;
        updatedPerms.delete(permKey);
      });
    }
  });
  return updatedPerms;
}

/**
 * Build grid row data from modules data
 */
export function buildGridRowData(
  modulesData: any,
  enabledModules: Set<string>
): Array<{
  module: string;
  moduleData: any;
  isModuleEnabled: boolean;
  id: string;
}> {
  if (!modulesData || Object.keys(modulesData).length === 0) {
    return [];
  }

  const rows: Array<{
    module: string;
    moduleData: any;
    isModuleEnabled: boolean;
    id: string;
  }> = [];

  Object.entries(modulesData).forEach(([moduleName, moduleData]) => {
    const isModuleEnabled = enabledModules.has(moduleName);
    rows.push({
      module: moduleName,
      moduleData,
      isModuleEnabled,
      id: moduleName
    });
  });

  return rows;
}

/**
 * Core logic for toggling module enabled state
 * Returns the new enabled modules set and whether permissions should be removed
 */
export function toggleModuleEnabledState(
  enabledModules: Set<string>,
  module: string
): {
  newSet: Set<string>;
  isCurrentlyEnabled: boolean;
  shouldRemovePermissions: boolean;
} {
  const newSet = new Set(enabledModules);
  const isCurrentlyEnabled = newSet.has(module);
  
  if (isCurrentlyEnabled) {
    newSet.delete(module);
  } else {
    newSet.add(module);
  }
  
  return {
    newSet,
    isCurrentlyEnabled,
    shouldRemovePermissions: isCurrentlyEnabled
  };
}

/**
 * Calculate new active module state when toggling
 */
export function calculateNewActiveModuleState(
  activeModule: string | null,
  module: string,
  isModuleEnabled: boolean
): string | null {
  if (activeModule === module && !isModuleEnabled) {
    return null; // Module is being disabled and it was active, so clear active state
  }
  return activeModule; // Keep current active module
}

/**
 * Create module click handler - sets active module and clears submodule
 */
export function createModuleClickHandler(
  isReadOnly: boolean | undefined,
  enabledModules: Set<string>,
  setActiveModule: (module: string | null) => void,
  setActiveSubmodule: (submodule: string | null) => void,
  checkEnabled: boolean = false
): (module: string) => void {
  return (module: string) => {
    // Allow navigation even in read-only mode
    if (checkEnabled && !enabledModules.has(module)) return;
    
    setActiveModule(module);
    setActiveSubmodule(null);
  };
}

/**
 * Create submodule click handler - sets active module and submodule
 */
export function createSubmoduleClickHandler(
  isReadOnly: boolean | undefined,
  enabledModules: Set<string>,
  setActiveModule: (module: string | null) => void,
  setActiveSubmodule: (submodule: string | null) => void,
  checkEnabled: boolean = false
): (module: string, submodule: string) => void {
  return (module: string, submodule: string) => {
    // Allow navigation even in read-only mode
    if (checkEnabled && !enabledModules.has(module)) return;
    
    setActiveModule(module);
    setActiveSubmodule(`${module}-${submodule}`);
  };
}

/**
 * Options for module toggle handler
 */
export interface ModuleToggleHandlerOptions<T extends string = string> {
  isReadOnly?: boolean;
  enabledModules: Set<string>;
  selectedPermissions: Set<string>;
  activeModule: string | null;
  activeSubmodule: string | null;
  modulesData: any;
  setEnabledModules: (updater: (prev: Set<string>) => Set<string>) => void;
  setSelectedPermissions: (updater: (prev: Set<string>) => Set<string>) => void;
  setActiveModule: (module: string | null) => void;
  setActiveSubmodule: (submodule: string | null) => void;
  onInputChange?: (field: T, value: any) => void;
  useAdvancedLogic?: boolean;
  currentSourceRole?: string; // Track which role these permissions came from
  currentRole?: string; // Current role for setting sourceRole on edits
}

/**
 * Create module toggle handler - handles module enable/disable with permission cleanup
 */
export function createModuleToggleHandler<T extends string = string>(
  options: ModuleToggleHandlerOptions<T>
): (module: string) => void {
  const {
    isReadOnly,
    selectedPermissions,
    activeModule,
    activeSubmodule,
    modulesData,
    setEnabledModules,
    setSelectedPermissions,
    setActiveModule,
    setActiveSubmodule,
    onInputChange,
    useAdvancedLogic = false,
    currentSourceRole,
    currentRole
  } = options;
  return (module: string) => {
    if (isReadOnly) return;
    
    setEnabledModules(prev => {
      const { newSet, shouldRemovePermissions } = toggleModuleEnabledState(prev, module);
      
      if (shouldRemovePermissions) {
        setSelectedPermissions(currentPerms => removeModulePermissions(module, currentPerms, modulesData));
        if (activeModule === module) {
          setActiveModule(null);
          setActiveSubmodule(null);
        }
      }
      
      if (onInputChange) {
        let newActiveModule = activeModule;
        let newActiveSubmodule = activeSubmodule;
        
        if (useAdvancedLogic) {
          newActiveModule = calculateNewActiveModuleState(activeModule, module, newSet.has(module));
          newActiveSubmodule = activeModule === module ? null : activeSubmodule;
        }
        
        const permissionData = buildPermissionData(
          newSet,
          selectedPermissions,
          newActiveModule,
          newActiveSubmodule,
          { 
            userCustomized: true, // User explicitly toggled module
            sourceRole: currentSourceRole ?? currentRole ?? undefined // Preserve or set sourceRole
          }
        );
        
        if (useAdvancedLogic) {
          setTimeout(() => {
            onInputChange('permissions' as T, permissionData);
          }, 50);
        } else {
          onInputChange('permissions' as T, permissionData);
        }
      }
      
      return newSet;
    });
  };
}

/**
 * Options for select all permissions handler
 */
export interface SelectAllPermissionsHandlerOptions<T extends string = string> {
  isReadOnly?: boolean;
  modulesData: any;
  enabledModules: Set<string>;
  activeModule: string | null;
  activeSubmodule: string | null;
  setSelectedPermissions: (updater: (prev: Set<string>) => Set<string>) => void;
  onInputChange?: (field: T, value: any) => void;
  useStrictCheck?: boolean;
  sourceRole?: string; // Track which role these permissions came from
}

/**
 * Create select all permissions handler
 */
export function createSelectAllPermissionsHandler<T extends string = string>(
  options: SelectAllPermissionsHandlerOptions<T>
): (module: string, submodule: string) => void {
  const {
    isReadOnly,
    modulesData,
    enabledModules,
    activeModule,
    activeSubmodule,
    setSelectedPermissions,
    onInputChange,
    useStrictCheck = false,
    sourceRole
  } = options;
  return (module: string, submodule: string) => {
    if (isReadOnly) return;
    
    let allPermissions: string[] = [];
    
    if (useStrictCheck) {
      const moduleData = modulesData[module];
      if (!moduleData?.submodules?.[submodule]) return;
      allPermissions = moduleData.submodules[submodule];
    } else {
      allPermissions = modulesData?.[module]?.submodules?.[submodule] ?? [];
    }
    
    setSelectedPermissions(prev => toggleAllPermissionsForSubmodule<T>(
      prev,
      allPermissions,
      enabledModules,
      activeModule,
      activeSubmodule,
      onInputChange as ((field: T, value: any) => void) | undefined,
      sourceRole
    ));
  };
}

/**
 * Create permission toggle handler
 * @param permissionKey - The permission key from the permission object (not concatenated)
 */
export function createPermissionToggleHandler<T extends string = string>(
  isReadOnly: boolean | undefined,
  enabledModules: Set<string>,
  activeModule: string | null,
  activeSubmodule: string | null,
  setSelectedPermissions: (updater: (prev: Set<string>) => Set<string>) => void,
  onInputChange?: ((field: T, value: any) => void) | undefined,
  sourceRole?: string
): (_module: string, _submodule: string, permissionKey: string) => void {
  return (_module: string, _submodule: string, permissionKey: string) => {
    if (isReadOnly) return;
    
    // Use the permission key directly without concatenation
    setSelectedPermissions(prev => togglePermissionInSet<T>(
      prev,
      permissionKey,
      enabledModules,
      activeModule,
      activeSubmodule,
      onInputChange as ((field: T, value: any) => void) | undefined,
      sourceRole
    ));
  };
}

