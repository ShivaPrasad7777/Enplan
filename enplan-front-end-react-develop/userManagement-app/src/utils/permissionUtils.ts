/**
 * Shared utility functions for permission management
 * Eliminates duplication between RolePermissionsTable and PermissionsTabLayout
 * Consolidates permission reset, change detection, and state management utilities
 */
import { useState, useEffect } from 'react';
export { getSessionSelectedPermissions, hasSessionPermission } from '../../../common-app/src/utils/permissionUtils';

// ==================== Types ====================

export interface PermissionState {
  enabledModules: Set<string>;
  selectedPermissions: Set<string>;
  activeModule: string | null;
  activeSubmodule: string | null;
}

export interface InitialPermissionState {
  enabledModules: Set<string>;
  selectedPermissions: Set<string>;
  activeModule: string | null;
  activeSubmodule: string | null;
}

/**
 * Type for mutable ref objects (replaces deprecated MutableRefObject)
 */
interface MutableRef<T> {
  current: T;
}

export interface ResetPermissionStateParams {
  initialPermissionState: InitialPermissionState | null;
  setEnabledModules: (modules: Set<string>) => void;
  setSelectedPermissions: (permissions: Set<string>) => void;
  setActiveModule: (module: string | null) => void;
  setActiveSubmodule: (submodule: string | null) => void;
  setHasPermissionChanges: (hasChanges: boolean) => void;
  onInputChange?: (field: any, value: any) => void;
  pendingUpdateTimeoutRef?: MutableRef<NodeJS.Timeout | null>;
  isUpdatingRef?: MutableRef<boolean>;
}

// ==================== Hook ====================

/**
 * Shared hook for permission state management
 */
export function usePermissionState() {
  const [enabledModules, setEnabledModules] = useState<Set<string>>(new Set());
  const [selectedPermissions, setSelectedPermissions] = useState<Set<string>>(new Set());
  const [activeModule, setActiveModule] = useState<string | null>(null);
  const [activeSubmodule, setActiveSubmodule] = useState<string | null>(null);

  // Track initial state and changes for reset button
  const [initialPermissionState, setInitialPermissionState] = useState<InitialPermissionState | null>(null);
  const [hasPermissionChanges, setHasPermissionChanges] = useState(false);

  return {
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
  };
}

/**
 * Custom hook to handle permission change tracking and reset functionality
 * Eliminates duplication of useEffect hooks across components
 */
export function usePermissionChangeTracking({
  enabledModules,
  selectedPermissions,
  activeModule,
  activeSubmodule,
  initialPermissionState,
  setHasPermissionChanges,
  onPermissionChangesChange,
  resetTrigger,
  setEnabledModules,
  setSelectedPermissions,
  setActiveModule,
  setActiveSubmodule,
  onInputChange,
  pendingUpdateTimeoutRef,
  isUpdatingRef
}: {
  enabledModules: Set<string>;
  selectedPermissions: Set<string>;
  activeModule: string | null;
  activeSubmodule: string | null;
  initialPermissionState: InitialPermissionState | null;
  setHasPermissionChanges: (hasChanges: boolean) => void;
  onPermissionChangesChange?: (hasChanges: boolean) => void;
  resetTrigger?: number;
  setEnabledModules: (modules: Set<string>) => void;
  setSelectedPermissions: (permissions: Set<string>) => void;
  setActiveModule: (module: string | null) => void;
  setActiveSubmodule: (submodule: string | null) => void;
  onInputChange?: (field: any, value: any) => void;
  pendingUpdateTimeoutRef?: any;
  isUpdatingRef?: any;
}) {
  // Track changes for reset functionality
  useEffect(() => {
    if (!initialPermissionState) {
      if (onPermissionChangesChange) {
        onPermissionChangesChange(false);
      }
      return;
    }

    const currentState = {
      enabledModules,
      selectedPermissions,
      activeModule,
      activeSubmodule
    };

    const hasChangesResult = checkPermissionChanges(currentState, initialPermissionState);
    setHasPermissionChanges(hasChangesResult);
    
    if (onPermissionChangesChange) {
      onPermissionChangesChange(hasChangesResult);
    }
  }, [enabledModules, selectedPermissions, initialPermissionState, onPermissionChangesChange, activeModule, activeSubmodule, setHasPermissionChanges]);

  // Reset permission table state when resetTrigger changes
  useEffect(() => {
    if (resetTrigger !== undefined && resetTrigger > 0) {
      resetPermissionState({
        initialPermissionState,
        setEnabledModules,
        setSelectedPermissions,
        setActiveModule,
        setActiveSubmodule,
        setHasPermissionChanges,
        onInputChange,
        pendingUpdateTimeoutRef,
        isUpdatingRef
      });
    }
  }, [resetTrigger, initialPermissionState, onInputChange, setEnabledModules, setSelectedPermissions, setActiveModule, setActiveSubmodule, setHasPermissionChanges, pendingUpdateTimeoutRef, isUpdatingRef]);
}

// ==================== Utility Functions ====================

/**
 * Checks if two sets are equal
 */
export function setsEqual(set1: Set<string>, set2: Set<string>): boolean {
  if (set1.size !== set2.size) return false;
  for (const item of set1) {
    if (!set2.has(item)) return false;
  }
  return true;
}

/**
 * Checks if permission state has changed compared to initial state
 */
export function checkPermissionChanges(
  currentState: PermissionState,
  initialState: PermissionState
): boolean {
  // Normalize values (trim + lowercase) before comparing to avoid
  // false positives caused by casing or extra whitespace differences.
  const normalize = (s: string) => s.toLowerCase().trim();

  const currentEnabled = Array.from(currentState.enabledModules).map(normalize).slice().sort((a, b) => a.localeCompare(b));
  const initialEnabled = Array.from(initialState.enabledModules).map(normalize).slice().sort((a, b) => a.localeCompare(b));

  const currentSelected = Array.from(currentState.selectedPermissions).map(normalize).slice().sort((a, b) => a.localeCompare(b));
  const initialSelected = Array.from(initialState.selectedPermissions).map(normalize).slice().sort((a, b) => a.localeCompare(b));

  return (
    JSON.stringify(currentEnabled) !== JSON.stringify(initialEnabled) ||
    JSON.stringify(currentSelected) !== JSON.stringify(initialSelected)
  );
}

/**
 * Resets permission state to initial values
 */
export function resetPermissionState({
  initialPermissionState,
  setEnabledModules,
  setSelectedPermissions,
  setActiveModule,
  setActiveSubmodule,
  setHasPermissionChanges,
  onInputChange,
  pendingUpdateTimeoutRef,
  isUpdatingRef
}: ResetPermissionStateParams): void {
  if (!initialPermissionState) return;
  
  // Cancel any pending updates
  if (pendingUpdateTimeoutRef?.current) {
    clearTimeout(pendingUpdateTimeoutRef.current);
    pendingUpdateTimeoutRef.current = null;
  }
  
  // Clear updating flag
  if (isUpdatingRef) {
    isUpdatingRef.current = false;
  }
  
  setEnabledModules(new Set(initialPermissionState.enabledModules));
  setSelectedPermissions(new Set(initialPermissionState.selectedPermissions));
  setActiveModule(initialPermissionState.activeModule);
  setActiveSubmodule(initialPermissionState.activeSubmodule);
  setHasPermissionChanges(false);

  if (onInputChange) {
    onInputChange('permissions', {
      enabledModules: Array.from(initialPermissionState.enabledModules).slice().sort((a, b) => a.localeCompare(b)),
      selectedPermissions: Array.from(initialPermissionState.selectedPermissions).slice().sort((a, b) => a.localeCompare(b)),
      activeModule: initialPermissionState.activeModule,
      activeSubmodule: initialPermissionState.activeSubmodule
    });
  }
}

/**
 * Extracts permission keys from permission array
 * Handles both string format and { key, label } object format
 */
export function extractPermissionKeys(permissions: any[]): string[] {
  return permissions.map((p: any) => {
    if (typeof p === 'string') return p;
    return p.key || p;
  });
}

/**
 * Checks if all permissions in a submodule are selected
 * @param selectedPermissions - Set of currently selected permissions
 * @param moduleKey - The module key
 * @param submoduleKey - The submodule key
 * @param permissions - Array of permissions for this submodule
 * @returns Object with isAllSelected boolean and permissionKeys array
 */
export function checkAllPermissionsSelected(
  selectedPermissions: Set<string>,
  moduleKey: string,
  submoduleKey: string,
  permissions: any[]
): { isAllSelected: boolean; permissionKeys: string[] } {
  const key = `${moduleKey}-${submoduleKey}`;
  
  // Extract permission keys - handle both string and { key, label } formats
  const permissionKeys = extractPermissionKeys(permissions);
  
  const currentPermissions = Array.from(selectedPermissions).filter(perm => {
    const permKey = perm.substring(key.length + 1); // Remove "moduleKey-submoduleKey-" prefix
    return perm.startsWith(`${key}-`) && permissionKeys.includes(permKey);
  });
  
  const isAllSelected = currentPermissions.length === permissions.length && permissions.length > 0;
  
  return { isAllSelected, permissionKeys };
}

// Session permission helpers are re-exported from common-app


