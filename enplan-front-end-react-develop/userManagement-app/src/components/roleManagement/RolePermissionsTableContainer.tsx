import React, { useMemo, useCallback, useEffect, useRef, useState } from 'react';
// Note: react-dom's flushSync is used in specific places to ensure state updates are flushed immediately, which is important for preventing UI inconsistencies during rapid interactions.
import { flushSync } from 'react-dom';
import { Box } from '@mui/material';
import ModulesTable from './ModulesTable';
import SubmodulesTable from './SubmodulesTable';
import PermissionsTable from './PermissionsTable';
import { getHeaderCellStyles } from '../userManagement/PermissionTableConstants';
import { createGridIcons } from '../../constants/userListConstants';
import { useModulePermissions } from '../../hooks/useModulePermissions';
import PermissionsHeaderRow from '../shared/PermissionsHeaderRow';
import { 
  usePermissionState, 
  usePermissionChangeTracking,
  checkAllPermissionsSelected
} from '../../utils/permissionUtils';
import type { RoleFormData } from '../../types/RoleFormData';

interface RolePermissionsTableContainerProps {
  formData: RoleFormData;
  onInputChange: (field: keyof RoleFormData, value: any) => void;
  resetTrigger?: number;
  isReadOnly?: boolean;
  onDuplicateClick?: () => void;
  onResetReady?: (resetFn: () => void) => void;
  onPermissionChangesChange?: (hasChanges: boolean) => void;
  onInitialSyncComplete?: () => void;
}

// Expose a module-level reference to the last-rendered component internals for capturing coverage
// This is a tiny non-behavioral hook for tests only and does not change runtime behavior.
let __lastRolePermissionsInternals: any = null;
export const getRolePermissionsInternals = () => __lastRolePermissionsInternals;

// Sort direction alias to improve readability
type SortDirection = 'asc' | 'desc' | null;

// Top-level helper: process permissions for a single submodule
const processSubmodulePermissionsHelper = (
  moduleName: string,
  submoduleName: string,
  permissions: any[],
  permissionKeys: string[],
  fullPaths: string[]
) => {
  for (const p of permissions) {
    const permKey = typeof p === 'string' ? p : (p.key || p);
    if (permissionKeys.includes(permKey)) {
      fullPaths.push(`${moduleName}-${submoduleName}-${permKey}`);
    }
  }
};

// Top-level helper: process all submodules for a module
const processModuleSubmodulesHelper = (
  moduleName: string,
  moduleData: any,
  permissionKeys: string[],
  fullPaths: string[]
) => {
  if (!moduleData?.submodules) return;
  for (const submoduleName of Object.keys(moduleData.submodules)) {
    const permissions = moduleData.submodules[submoduleName];
    if (Array.isArray(permissions)) {
      processSubmodulePermissionsHelper(moduleName, submoduleName, permissions, permissionKeys, fullPaths);
    }
  }
};

// Top-level helper: reconstruct full permission paths from permission keys
const reconstructPermissionPathsHelper = (permissionKeys: string[], modulesDataMap: Record<string, any>): string[] => {
  const fullPaths: string[] = [];
  if (!modulesDataMap || !Array.isArray(permissionKeys) || permissionKeys.length === 0) return fullPaths;
  for (const moduleName of Object.keys(modulesDataMap)) {
    processModuleSubmodulesHelper(moduleName, modulesDataMap[moduleName], permissionKeys, fullPaths);
  }
  return fullPaths;
};
//Export helpers for testing and reuse in other components if needed; reused in test file for coverage and in RolePermissionsTableContainer to avoid duplication and ensure consistent permission path processing logic.
export { processSubmodulePermissionsHelper, processModuleSubmodulesHelper, reconstructPermissionPathsHelper };

const RolePermissionsTableContainer: React.FC<RolePermissionsTableContainerProps> = ({
  formData,
  onInputChange,
  resetTrigger,
  isReadOnly = false,
  onDuplicateClick,
  onResetReady,
  onPermissionChangesChange,
  onInitialSyncComplete
}) => {
  const { modulesData, loading, error } = useModulePermissions();

  // Interactive state for modules, submodules, and permissions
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

  /**
   * Helper function to process permissions for a single submodule
   */
  // Use top-level helpers for permission path processing
  const reconstructPermissionPaths = useCallback((permissionKeys: string[], modulesDataMap: Record<string, any>): string[] => {
    return reconstructPermissionPathsHelper(permissionKeys, modulesDataMap);
  }, []);

  const notifyInitialSyncComplete = useCallback(() => {
    try {
      if (typeof onInitialSyncComplete === 'function') {
        setTimeout(() => onInitialSyncComplete && onInitialSyncComplete(), 20);
      }
    } catch (e) {
      console.warn('onInitialSyncComplete callback failed', e);
    }
  }, [onInitialSyncComplete]);

  const initializeEditModePermissions = useCallback((existingPermissions: any) => {
    const perms: any = existingPermissions ?? {};
    const initEnabled = new Set<string>(perms.enabledModules ?? []);
    const permissionKeysFromDb = perms.selectedPermissions || [];
    const reconstructedPaths = reconstructPermissionPaths(permissionKeysFromDb, modulesData);
    const initSelected = new Set(reconstructedPaths);

    setEnabledModules(initEnabled);
    setSelectedPermissions(initSelected);
    setActiveModule((perms.activeModule as string) ?? null);
    setActiveSubmodule((perms.activeSubmodule as string) ?? null);

    setInitialPermissionState({
      enabledModules: new Set<string>(initEnabled),
      selectedPermissions: new Set<string>(initSelected),
      activeModule: (perms.activeModule as string) ?? null,
      activeSubmodule: (perms.activeSubmodule as string) ?? null
    });

    notifyInitialSyncComplete();
  }, [modulesData, reconstructPermissionPaths, setEnabledModules, setSelectedPermissions, setActiveModule, setActiveSubmodule, setInitialPermissionState, notifyInitialSyncComplete]);

  const initializeCreateModePermissions = useCallback((moduleKeys: string[]) => {
    const allModulesSet = new Set(moduleKeys);
    const emptySelected = new Set<string>();

    setEnabledModules(allModulesSet);
    setSelectedPermissions(emptySelected);
    setActiveModule(null);
    setActiveSubmodule(null);

    setInitialPermissionState({
      enabledModules: new Set(allModulesSet),
      selectedPermissions: new Set(emptySelected),
      activeModule: null,
      activeSubmodule: null
    });

    if (onInputChange) {
      onInputChange('permissions', {
        enabledModules: Array.from(allModulesSet),
        selectedPermissions: Array.from(emptySelected),
        activeModule: null,
        activeSubmodule: null
      });
    }
    notifyInitialSyncComplete();
  }, [onInputChange, setEnabledModules, setSelectedPermissions, setActiveModule, setActiveSubmodule, setInitialPermissionState, notifyInitialSyncComplete]);

  // Initialize permission state when modules data is loaded
  const initializePermissionsState = useCallback(() => {
    if (!(modulesData && Object.keys(modulesData).length > 0) || initialPermissionState) return;

    const moduleKeys = Object.keys(modulesData);
    const existingPermissions = formData?.permissions ?? {};
    const isEditMode = formData.id !== undefined && formData.id !== null;

    if (isEditMode) {
      initializeEditModePermissions(existingPermissions);
    } else {
      initializeCreateModePermissions(moduleKeys);
    }
  }, [modulesData, initialPermissionState, formData.permissions, formData.id, initializeEditModePermissions, initializeCreateModePermissions]);

  useEffect(() => {
    initializePermissionsState();
  }, [initializePermissionsState]);

  // Use custom hook for change tracking and reset functionality (eliminates duplication)
  usePermissionChangeTracking({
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
    onInputChange
  });

  // Update formData when permissions change
  // Helpers to keep updateFormData concise and easier to reason about
  const buildSortedArrays = useCallback(() => {
    const enabledArray = Array.from(enabledModules).slice().sort((a, b) => a.localeCompare(b));
    const selectedArray = Array.from(selectedPermissions).slice().sort((a, b) => a.localeCompare(b));
    return { enabledArray, selectedArray };
  }, [enabledModules, selectedPermissions]);

  const parentMatches = useCallback((enabledArray: string[], selectedArray: string[]) => {
    const parentEnabled = (formData?.permissions?.enabledModules ?? []).slice().sort((a: string, b: string) => a.localeCompare(b));
    const parentSelected = (formData?.permissions?.selectedPermissions ?? []).slice().sort((a: string, b: string) => a.localeCompare(b));
    return JSON.stringify(parentEnabled) === JSON.stringify(enabledArray) && JSON.stringify(parentSelected) === JSON.stringify(selectedArray);
  }, [formData]);

  const sendPayload = useCallback((payload: any) => {
    console.log('📤 updateFormData sending:', payload);
    onInputChange && onInputChange('permissions', payload);
  }, [onInputChange]);

  const updateFormData = useCallback(() => {
    if (!onInputChange) return;

    const { enabledArray, selectedArray } = buildSortedArrays();

    // Create mode — always sync full state
    if (!initialPermissionState) {
      sendPayload({ enabledModules: enabledArray, selectedPermissions: selectedArray, activeModule, activeSubmodule });
      return;
    }

    // Edit mode: compare against initial permission state
    const initialEnabled = Array.from(initialPermissionState.enabledModules).slice().sort((a, b) => a.localeCompare(b));
    const initialSelected = Array.from(initialPermissionState.selectedPermissions).slice().sort((a, b) => a.localeCompare(b));

    const setsChanged = JSON.stringify(enabledArray) !== JSON.stringify(initialEnabled) || JSON.stringify(selectedArray) !== JSON.stringify(initialSelected);

    if (setsChanged) {
      // There are real permission changes — include navigation only when different from initial
      const payload: any = { enabledModules: enabledArray, selectedPermissions: selectedArray };
      if (initialPermissionState.activeModule !== activeModule) payload.activeModule = activeModule;
      if (initialPermissionState.activeSubmodule !== activeSubmodule) payload.activeSubmodule = activeSubmodule;
      console.log('📤 updateFormData sending (changed sets):', payload);
      sendPayload(payload);
      return;
    }

    // No local permission set changes. If parent already matches, skip.
    if (parentMatches(enabledArray, selectedArray)) {
      console.log('📤 updateFormData: skipping parent update (no permission set changes, parent in sync)');
      return;
    }

    // Parent out-of-sync: send minimal sync payload so parent can clear changed flag
    const minimalPayload: any = { enabledModules: enabledArray, selectedPermissions: selectedArray };
    if (initialPermissionState.activeModule !== activeModule) minimalPayload.activeModule = activeModule;
    if (initialPermissionState.activeSubmodule !== activeSubmodule) minimalPayload.activeSubmodule = activeSubmodule;
    console.log('📤 updateFormData sending (sync revert):', minimalPayload);
    sendPayload(minimalPayload);
  }, [buildSortedArrays, initialPermissionState, activeModule, activeSubmodule, parentMatches, sendPayload, onInputChange]);

  // Calculate table dimensions
  const { tableHeight, minRows } = useMemo(() => {
    if (!modulesData) return { tableHeight: '168px', minRows: 3 };

    const moduleCount = Object.keys(modulesData).length;
    const minRows = 3;
    const maxRows = 6;
    // Display between minRows and maxRows rows; if moduleCount is within that range use moduleCount,
    // otherwise clamp to [minRows, maxRows]. Child grids render with headerHeight=0 because
    // the container draws the unified header. Use headerHeight=0 so the body fits exactly.
    const actualRows = Math.min(maxRows, Math.max(minRows, moduleCount));
    const rowHeight = 40;
    const headerHeight = 0; // unified header is outside child grids
    // Calculate exact body height for N rows; avoid extra padding so partial rows don't show.
    const totalHeight = (actualRows * rowHeight) + headerHeight;

    return {
      tableHeight: `${totalHeight}px`,
      minRows: actualRows
    };
  }, [modulesData]);

  // Grid refs for programmatic sorting
  const modulesGridRef = useRef<any>(null);
  const submodulesGridRef = useRef<any>(null);
  const permissionsGridRef = useRef<any>(null);

  // Keep a ref of activeModule to handle fast user interactions where
  // setState updates haven't flushed yet (click module then immediately click submodule).
  const activeModuleRef = useRef<string | null>(null);
  // When a user clicks a module while it's disabled, remember that click
  // so that a subsequent enable+click sequence can be handled specially.
  const lastClickedWhileDisabledRef = useRef<string | null>(null);

  const gridIcons = useMemo(() => createGridIcons(), []);

  // Sort state
  const [modulesSort, setModulesSort] = useState<SortDirection>(null);
  const [submodulesSort, setSubmodulesSort] = useState<SortDirection>(null);
  const [permissionsSort, setPermissionsSort] = useState<SortDirection>(null);

  const applySortToGrid = useCallback((gridRef: any, field: string, sortDirection: string | null) => {
    try {
      const api = gridRef?.current?.api;
      if (!api) return;
      if (!sortDirection) {
        api.setSortModel([]);
      } else {
        api.setSortModel([{ colId: field, sort: sortDirection }]);
      }
    } catch (e) {
      console.warn('applySortToGrid failed', e);
    }
  }, []);

  const toggleSort = useCallback((which: 'modules' | 'submodules' | 'permissions') => {
    const getNextSortState = (currentSort: SortDirection): SortDirection => {
      if (currentSort === 'asc') return 'desc';
      if (currentSort === 'desc') return null;
      return 'asc';
    };

    if (which === 'modules') {
      const next = getNextSortState(modulesSort);
      setModulesSort(next);
      applySortToGrid(modulesGridRef, 'name', next);
    } else if (which === 'submodules') {
      const next = getNextSortState(submodulesSort);
      setSubmodulesSort(next);
      applySortToGrid(submodulesGridRef, 'name', next);
    } else if (which === 'permissions') {
      const next = getNextSortState(permissionsSort);
      setPermissionsSort(next);
      applySortToGrid(permissionsGridRef, 'name', next);
    }
  }, [applySortToGrid, modulesSort, submodulesSort, permissionsSort]);

  // Prepare modules data
  const modulesTableData = useMemo(() => {
    if (!modulesData) return [];
    
    return Object.keys(modulesData).map(moduleName => ({
      name: moduleName,
      isEnabled: enabledModules.has(moduleName),
      isActive: activeModule === moduleName
    }));
  }, [modulesData, enabledModules, activeModule]);

  // Prepare submodules data
  const submodulesTableData = useMemo(() => {
    if (!activeModule || !modulesData) return [];

    // Find actual module key (case-insensitive) to be robust against casing differences
    const moduleKey = Object.keys(modulesData).find(k => k.toLowerCase().trim() === activeModule.toLowerCase().trim());
    if (!moduleKey || !modulesData[moduleKey]?.submodules) return [];

    // Only show submodules when the module is enabled. If the module
    // toggle is off, we should not display its submodules even if the
    // user clicks the module name.
    if (!enabledModules.has(moduleKey)) return [];

    const submodules = Object.keys(modulesData[moduleKey].submodules);
    return submodules.map(submoduleName => ({
      name: submoduleName,
      isActive: activeSubmodule === `${moduleKey}-${submoduleName}`
    }));
  }, [activeModule, modulesData, activeSubmodule]);

  // Prepare permissions data
  const permissionsTableData = useMemo(() => {
    return ((): any[] => {
      if (!activeSubmodule || !modulesData) return [];

      // Split activeSubmodule into module and submodule at the first hyphen only
      const hyphenIndex = activeSubmodule.indexOf('-');
      if (hyphenIndex === -1) return [];
      const activeModuleNameRaw = activeSubmodule.substring(0, hyphenIndex);
      const activeSubmoduleNameRaw = activeSubmodule.substring(hyphenIndex + 1);

      const moduleKey = Object.keys(modulesData).find(k => k.toLowerCase().trim() === activeModuleNameRaw.toLowerCase().trim());
      if (!moduleKey) return [];

      const moduleData = modulesData[moduleKey];
      if (!moduleData?.submodules) return [];

      const submoduleKey = Object.keys(moduleData.submodules).find(s => s.toLowerCase().trim() === activeSubmoduleNameRaw.toLowerCase().trim());
      if (!submoduleKey) return [];

      const permissions = moduleData.submodules[submoduleKey] || [];
      const key = `${moduleKey}-${submoduleKey}`;

      const { isAllSelected } = checkAllPermissionsSelected(selectedPermissions, moduleKey, submoduleKey, permissions);

      const result: any[] = [];
      if (permissions.length > 0) {
        result.push({ id: `${key}-select-all`, key: 'select-all', name: 'Select All', isSelected: isAllSelected, isSelectAll: true });
      }

      permissions.forEach((permission: any) => {
        const permKey = typeof permission === 'string' ? permission : (permission.key || permission);
        const permLabel = typeof permission === 'string' ? permission : (permission.label || permission.key || permission);
        result.push({ id: `${key}-${permKey}`, key: permKey, name: permLabel, isSelected: selectedPermissions.has(`${key}-${permKey}`), isSelectAll: false });
      });

      return result;
    })();
  }, [activeSubmodule, modulesData, selectedPermissions]);

  // Compute scopeKey for grid isolation
  const permissionsScopeKey = useMemo(() => {
    if (!activeSubmodule) return null;
    return activeSubmodule; // This is already in the format: moduleKey-submoduleKey
  }, [activeSubmodule]);

  // Debug selectedPermissions changes
  useEffect(() => {
    console.log('🔁 selectedPermissions changed:', Array.from(selectedPermissions));
  }, [selectedPermissions]);

  // Event handlers
  const handleModuleClick = useCallback((moduleName: string) => {
    if (!modulesData) return;
    const moduleKey = Object.keys(modulesData).find(k => k.toLowerCase().trim() === moduleName.toLowerCase().trim()) ?? moduleName;

    const isEnabled = enabledModules.has(moduleKey);

    // If the user clicked this module while it was disabled, remember that
    // intent so a later enable+click sequence can open submodules.
    if (!isEnabled) {
      lastClickedWhileDisabledRef.current = moduleKey;
      // Intent persists until the module is clicked again after being enabled, or a different disabled module is clicked
      // Still set activeModule so the UI highlights the row; submodules won't render until enabled
      activeModuleRef.current = moduleKey;
      setActiveModule(moduleKey);
      setActiveSubmodule(null);
      if (!isReadOnly) updateFormData();
      return;
    }

    // If module is enabled and the last click was while it was disabled,
    // this covers: click (disabled) -> toggle ON -> click (open expected).
    if (isEnabled && lastClickedWhileDisabledRef.current === moduleKey) {
      lastClickedWhileDisabledRef.current = null;
      // Force a refresh by clearing and re-setting activeModule on next tick.
      setActiveModule(null);
      setTimeout(() => {
        activeModuleRef.current = moduleKey;
        setActiveModule(moduleKey);
        setActiveSubmodule(null);
        if (!isReadOnly) updateFormData();
      }, 0);
      return;
    }

    // If clicking the currently active module that is already enabled,
    // do nothing — avoid reloading submodules on repeated clicks.
    if (activeModule === moduleKey && isEnabled) {
      return;
    }

    // Normal behavior: set active module and clear submodule selection.
    // Use flushSync to ensure state updates complete synchronously so memos
    // recompute immediately with updated state, preventing placeholder flash.
    activeModuleRef.current = moduleKey;
    flushSync(() => {
      setActiveModule(moduleKey);
      setActiveSubmodule(null);
    });
    if (!isReadOnly) updateFormData();
  }, [updateFormData, modulesData, isReadOnly, enabledModules, activeModule]);

  // keep the ref in sync with state in case activeModule is changed elsewhere
  useEffect(() => {
    activeModuleRef.current = activeModule;
  }, [activeModule]);

  const handleModuleToggle = useCallback((moduleName: string) => {
    if (isReadOnly) return;
    const willDisable = enabledModules.has(moduleName);

    if (willDisable) {
      // Remove related permissions immediately
      setSelectedPermissions(prevSelected => new Set(Array.from(prevSelected).filter(perm => !perm.startsWith(`${moduleName}-`))));
      setEnabledModules(prev => {
        const newSet = new Set(prev);
        newSet.delete(moduleName);
        return newSet;
      });
      // Close navigation if the disabled module was open so child tables
      // render their placeholder rows. Clear the ref/state accordingly.
      // Use optional chaining below to satisfy lint/Sonar (concise and safe).
      // This check clears `activeSubmodule` when it belongs to the disabled module.
      if (activeModule === moduleName) {
        setActiveModule(null);
        setActiveSubmodule(null);
        activeModuleRef.current = null;
      } else if (activeSubmodule?.startsWith(`${moduleName}-`)) {
        // activeSubmodule may be undefined/null; optional chaining avoids
        // an explicit `&&` check and reads more clearly.
        setActiveSubmodule(null);
      }
    } else {
      setEnabledModules(prev => {
        const newSet = new Set(prev);
        newSet.add(moduleName);
        return newSet;
      });


      // If we're in edit mode and the initial permission state had
      // this module enabled with selected permissions, restore those
      // permissions when the user re-enables the module. This ensures
      // toggling off then on will correctly revert to the initial state.
      if (initialPermissionState?.enabledModules?.has(moduleName)) {
        const initialPermsForModule = Array.from(initialPermissionState.selectedPermissions).filter(p => p.startsWith(`${moduleName}-`));
        if (initialPermsForModule.length > 0) {
          setSelectedPermissions(prev => {
            const newSet = new Set(prev);
            initialPermsForModule.forEach(p => newSet.add(p));
            return newSet;
          });
        }
      }
    }

    setTimeout(updateFormData, 0);
  // Include `activeModule` and `activeSubmodule` in the dependency array
  // so the toggle logic observes the most recent navigation state. The
  // callback clears/restores navigation (active module/submodule) when
  // toggling a module; having these in the deps avoids stale-closure bugs
  // where the handler would act on outdated navigation values.
  }, [enabledModules, updateFormData, initialPermissionState, activeModule, activeSubmodule]);

  // Resolve module key for a submodule (extract helper to reduce nesting/complexity)
  const resolveModuleKeyForSubmodule = useCallback((explicitModuleName: string | null, submoduleName: string) => {
    if (!modulesData) return undefined;

    if (explicitModuleName) {
      const resolved = Object.keys(modulesData).find(k => k.toLowerCase().trim() === explicitModuleName.toLowerCase().trim());
      return resolved ?? explicitModuleName;
    }

    const refModule = activeModuleRef.current;
    if (refModule) {
      const resolved = Object.keys(modulesData).find(k => k.toLowerCase().trim() === refModule.toLowerCase().trim());
      if (resolved) return resolved;
    }

    // Prefer enabled modules first
    let moduleKey = Object.keys(modulesData).find(k => {
      if (!enabledModules.has(k)) return false;
      const submods = modulesData[k]?.submodules ? Object.keys(modulesData[k].submodules) : [];
      return submods.some(s => s.toLowerCase().trim() === submoduleName.toLowerCase().trim());
    });

    if (!moduleKey) {
      moduleKey = Object.keys(modulesData).find(k => {
        const submods = modulesData[k]?.submodules ? Object.keys(modulesData[k].submodules) : [];
        return submods.some(s => s.toLowerCase().trim() === submoduleName.toLowerCase().trim());
      });
    }

    return moduleKey;
  }, [modulesData, enabledModules]);

  const handleSubmoduleClick = useCallback((moduleName: string | null, submoduleName: string) => {
    if (!modulesData) return;

    const moduleKey = resolveModuleKeyForSubmodule(moduleName, submoduleName);
    if (!moduleKey) {
      console.error('❌ Could not resolve module for submodule:', submoduleName);
      return;
    }

    const moduleData = modulesData[moduleKey];
    if (!moduleData?.submodules) {
      console.error('❌ Module has no submodules:', moduleKey);
      return;
    }

    const submoduleKey = Object.keys(moduleData.submodules).find(s => s.toLowerCase().trim() === submoduleName.toLowerCase().trim());
    if (!submoduleKey) {
      console.error('❌ Submodule not found in module:', { submoduleName, moduleKey });
      return;
    }

    // Ensure the module is active
    setActiveModule(moduleKey);

    // If module is not enabled, only enable it in editable mode
    if (!enabledModules.has(moduleKey)) {
      if (isReadOnly) {
        // In read-only mode we cannot enable the module, so don't open submodule
        return;
      }

      setEnabledModules(prev => {
        const newSet = new Set(prev);
        newSet.add(moduleKey);
        return newSet;
      });
      setTimeout(updateFormData, 0);
    }

    const newActiveSubmodule = `${moduleKey}-${submoduleKey}`;
    setActiveSubmodule(newActiveSubmodule);
    if (!isReadOnly) {
      updateFormData();
    }
  }, [modulesData, enabledModules, resolveModuleKeyForSubmodule, updateFormData, isReadOnly]);

  // Debug active module and enabled modules
  useEffect(() => {
    console.log('🔔 activeModule/enabledModules state:', {
      activeModule,
      enabledModules: Array.from(enabledModules),
      enabledModulesJson: JSON.stringify(Array.from(enabledModules))
    });
  }, [activeModule, enabledModules]);

  // Update module-level internals reference so tests can import and exercise helpers.
  __lastRolePermissionsInternals = {
    updateFormData,
    initializePermissionsState,
    initializeCreateModePermissions,
    initializeEditModePermissions,
    resolveModuleKeyForSubmodule,
    handleSubmoduleClick,
    handleModuleClick,
    handleModuleToggle,
    toggleSort,
    applySortToGrid
  };

  const handlePermissionToggle = useCallback((permissionKey: string) => {
    console.log('🧭 handlePermissionToggle invoked', { permissionKey, activeSubmodule });
    if (isReadOnly) return;
    if (!activeSubmodule) {
      console.log('❌ No activeSubmodule; ignoring permission toggle');
      return;
    }

    const permKey = `${activeSubmodule}-${permissionKey}`;
    setSelectedPermissions(prev => {
      console.log('🧾 selectedPermissions before toggle:', Array.from(prev));
      const newSet = new Set(prev);
      if (newSet.has(permKey)) {
        newSet.delete(permKey);
        console.log('🧾 removed permKey:', permKey);
      } else {
        newSet.add(permKey);
        console.log('🧾 added permKey:', permKey);
      }

      console.log('🧾 selectedPermissions after toggle (scheduled):', Array.from(newSet));
      setTimeout(updateFormData, 0);
      return newSet;
    });
  }, [activeSubmodule, updateFormData]);

  const handleSelectAllToggle = useCallback(() => {
    if (isReadOnly) return;
    if (!activeSubmodule || !modulesData) return;

    // Hyphen-safe split: only split at the first hyphen so submodule names with hyphens work
    const hyphenIndex = activeSubmodule.indexOf('-');
    if (hyphenIndex === -1) return;
    const activeModuleNameRaw = activeSubmodule.substring(0, hyphenIndex);
    const activeSubmoduleNameRaw = activeSubmodule.substring(hyphenIndex + 1);

    const moduleKey = Object.keys(modulesData).find(k => k.toLowerCase().trim() === activeModuleNameRaw.toLowerCase().trim());
    if (!moduleKey) return;

    const moduleData = modulesData[moduleKey];
    if (!moduleData?.submodules) return;

    const submoduleKey = Object.keys(moduleData.submodules).find(s => s.toLowerCase().trim() === activeSubmoduleNameRaw.toLowerCase().trim());
    if (!submoduleKey) return;

    const permissions = moduleData.submodules[submoduleKey] || [];
    const key = `${moduleKey}-${submoduleKey}`;
    
    // Use utility function to check if all permissions are selected (eliminates duplication)
    const { isAllSelected, permissionKeys } = checkAllPermissionsSelected(
      selectedPermissions,
      moduleKey,
      submoduleKey,
      permissions
    );

    setSelectedPermissions(prev => {
      const newSet = new Set(prev);

      if (isAllSelected) {
        // Deselect all - use permission keys
        permissionKeys.forEach((permKey: string) => {
          newSet.delete(`${key}-${permKey}`);
        });
      } else {
        // Select all - use permission keys
        permissionKeys.forEach((permKey: string) => {
          newSet.add(`${key}-${permKey}`);
        });
      }

      // ensure form is updated promptly
      updateFormData();
      return newSet;
    });
  }, [activeSubmodule, modulesData, selectedPermissions, updateFormData]);

  // Ensure formData stays in sync with local state changes so save actions capture current selections.
  useEffect(() => {
    updateFormData();
  }, [enabledModules, selectedPermissions, activeModule, activeSubmodule, updateFormData]);

  const handlePermissionTableReset = useCallback((keepNavigationOpen = false) => {
    if (initialPermissionState) {
      setEnabledModules(new Set(initialPermissionState.enabledModules));
      setSelectedPermissions(new Set(initialPermissionState.selectedPermissions));
      
      // If keepNavigationOpen is true, preserve current active module/submodule
      // Otherwise, reset to initial state (closing navigation)
      if (!keepNavigationOpen) {
        setActiveModule(initialPermissionState.activeModule);
        setActiveSubmodule(initialPermissionState.activeSubmodule);
      }
      
      if (onInputChange) {
        const resetPayload: any = {
          enabledModules: Array.from(initialPermissionState.enabledModules),
          selectedPermissions: Array.from(initialPermissionState.selectedPermissions)
        };
        
        // Only include navigation state if we're closing navigation
        if (!keepNavigationOpen) {
          resetPayload.activeModule = initialPermissionState.activeModule;
          resetPayload.activeSubmodule = initialPermissionState.activeSubmodule;
        }
        
        onInputChange('permissions', resetPayload);
      }
    }
  }, [initialPermissionState, onInputChange]);

  // Expose reset function to parent
  useEffect(() => {
    if (onResetReady) {
      // Wrap to ensure parent reset also closes navigation
      onResetReady(() => handlePermissionTableReset(false));
    }
  }, [onResetReady, handlePermissionTableReset]);

  // If permissions were changed and then reverted back to the initial state,
  // programmatically trigger the table reset handler so the table UI resets.
  // Keep navigation open (keepNavigationOpen=true) so user stays on current submodule/permissions.
  const prevHasPermissionChangesRef = useRef<boolean>(false);
  useEffect(() => {
    if (!initialPermissionState) {
      prevHasPermissionChangesRef.current = hasPermissionChanges;
      return;
    }

    // transition from changed -> not changed indicates a revert
    if (prevHasPermissionChangesRef.current && !hasPermissionChanges) {
      setTimeout(() => {
        try {
          handlePermissionTableReset(true); // Pass true to keep navigation open
        } catch (e) {
          console.warn('Failed to programmatically trigger permission table reset', e);
        }
      }, 0);
    }

    prevHasPermissionChangesRef.current = hasPermissionChanges;
  }, [hasPermissionChanges, initialPermissionState, handlePermissionTableReset]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        Loading...
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ color: 'red', p: 2 }}>
        Error loading permissions: {error}
      </Box>
    );
  }

  const isModuleEnabled = activeModule ? enabledModules.has(activeModule) : false;

  // Compute sort icons outside of JSX to avoid nested ternaries in markup
  const getSortIcon = (s: SortDirection) => {
    if (s === 'asc') return gridIcons.sortAscending;
    if (s === 'desc') return gridIcons.sortDescending;
    return gridIcons.sortUnSort;
  };

  const modulesSortIcon = getSortIcon(modulesSort);
  const submodulesSortIcon = getSortIcon(submodulesSort);
  const permissionsSortIcon = getSortIcon(permissionsSort);

  return (
    <Box sx={{ width: '100%', maxWidth: '100%' }}>
      {/* Permissions Section with Action Buttons */}
      <PermissionsHeaderRow
        isReadOnly={isReadOnly}
        hasPermissionChanges={hasPermissionChanges}
        onReset={() => handlePermissionTableReset(false)}
        onDuplicate={onDuplicateClick}
        // Enable duplicate button only when roleName has non-whitespace content
        duplicateEnabled={!!formData?.roleName?.trim()}
      />

      {/* Unified table block: header + body */}
      <Box sx={{
        width: '100%',
        maxWidth: '100%',
        boxSizing: 'border-box',
        border: '1px solid rgb(241 241 239)',
        borderRadius: 0,
        overflow: 'hidden'
      }}>
        {/* Table Header matching user permissions style */}
        <Box sx={{ display: 'flex', backgroundColor: '#f8f9fa', borderBottom: 'none' }}>
          <Box
            component="button"
            sx={{
              ...getHeaderCellStyles('360px'),
              position: 'relative',
              pr: '28px',
              cursor: 'pointer'
            }}
            onClick={() => toggleSort('modules')}
            tabIndex={0}
          >
            <Box component="span">Modules</Box>
            <Box
              component="span"
              sx={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)' }}
              dangerouslySetInnerHTML={{ __html: modulesSortIcon }}
            />
          </Box>

          <Box
            component="button"
            sx={{
              ...getHeaderCellStyles('320px'),
              position: 'relative',
              pr: '28px',
              cursor: 'pointer'
            }}
            onClick={() => toggleSort('submodules')}
            tabIndex={0}
          >
            <Box component="span">Sub Module</Box>
            <Box
              component="span"
              sx={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)' }}
              dangerouslySetInnerHTML={{ __html: submodulesSortIcon }}
            />
          </Box>

          <Box
            component="button"
            sx={{
              ...getHeaderCellStyles('flex: 1.2', true),
              position: 'relative',
              pr: '28px',
              cursor: 'pointer'
            }}
            onClick={() => toggleSort('permissions')}
            tabIndex={0}
          >
            <Box component="span">Permissions</Box>
            <Box
              component="span"
              sx={{ position: 'absolute', right: 6, top: '50%', transform: 'translateY(-50%)' }}
              dangerouslySetInnerHTML={{ __html: permissionsSortIcon }}
            />
          </Box>
        </Box>

        {/* Table Body: three grids side-by-side with outer borders removed so header appears unified */}
        <Box sx={{
          display: 'flex',
          width: '100%',
          maxWidth: '100%',
          overflow: 'hidden',
          boxSizing: 'border-box',
          // AG Grid sometimes leaves a 1px hairline from header/body wrappers or header cells.
          // Force remove any remaining borders / shadows so the unified header appears seamless.
          '& .ag-root, & .ag-root-wrapper, & .ag-root-wrapper-body': {
            border: '0 !important',
            boxShadow: 'none !important'
          },
          '& .ag-header, & .ag-column-headers, & .ag-header-cell, & .ag-header-cell-label, & .ag-header-viewport': {
            borderBottom: '0 !important',
            boxShadow: 'none !important',
            backgroundColor: 'transparent !important'
          },
          // Remove top border from the first body row cells (covers multiple AG Grid theme structures)
          '& .ag-center-cols-container .ag-row:first-of-type .ag-cell, & .ag-body-viewport .ag-row:first-of-type .ag-cell': {
            borderTop: '0 !important'
          },
          // Also clear any pseudo-element borders that might be injected by themes
          '& .ag-root-wrapper::before, & .ag-root-wrapper::after, & .ag-header::before, & .ag-header::after': {
            display: 'none !important'
          }
        }}>
          <ModulesTable
            modules={modulesTableData}
            onModuleClick={handleModuleClick}
            onModuleToggle={handleModuleToggle}
            isReadOnly={isReadOnly}
            tableHeight={tableHeight}
            minRows={minRows}
            noOuterBorder
            externalGridRef={modulesGridRef}
          />

          <SubmodulesTable
            submodules={submodulesTableData}
            onSubmoduleClick={handleSubmoduleClick}
            moduleName={activeModule}
            tableHeight={tableHeight}
            minRows={minRows}
            noOuterBorder
            externalGridRef={submodulesGridRef}
          />

          <PermissionsTable
            permissions={permissionsTableData}
            onPermissionToggle={handlePermissionToggle}
            onSelectAllToggle={handleSelectAllToggle}
            isReadOnly={isReadOnly}
            tableHeight={tableHeight}
            minRows={minRows}
            isModuleEnabled={isModuleEnabled}
            noOuterBorder
            externalGridRef={permissionsGridRef}
            scopeKey={permissionsScopeKey}
          />
        </Box>
      </Box>
    </Box>
  );
};


export default RolePermissionsTableContainer;