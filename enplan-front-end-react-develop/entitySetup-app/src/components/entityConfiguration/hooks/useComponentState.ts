import { useState, useRef, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { ModulesRef } from '../Modules';
import { 
  saveEntityConfigTab, 
  getEntityConfigTab, 
  clearEntityConfigTab,
  isEntityConfigurationPage,
  shouldRestoreTabForEntity
} from '../../../utils/tabSessionStorage';

// Custom hook to manage component state
export const useComponentState = (isViewMode: boolean, entityId?: string) => {
  const location = useLocation();
  
  // Get initial tab value from sessionStorage
  const getInitialTabValue = (): number => {
    // Only restore if we're definitely on an entity configuration page
    if (!isEntityConfigurationPage(location.pathname)) {
      clearEntityConfigTab(); // Clear if we're not on the right page
      return 0;
    }
    
    if (!shouldRestoreTabForEntity(location.pathname, entityId)) {
      return 0;
    }
    
    const stored = getEntityConfigTab();
    if (stored && (!entityId || stored.entityId === entityId)) {
      // Double-check that we're still on the right page before restoring
      const currentPath = window.location.pathname;
      if (isEntityConfigurationPage(currentPath)) {
        console.log('EntitySetup: Restoring tab from sessionStorage:', stored.tabValue);
        return stored.tabValue;
      } else {
         // Step through the case where we expected to restore but we're not on the right page, so we clear storage and do not restore
        clearEntityConfigTab();
        return 0;
      }
    }
    
    return 0;
  };

  const [tabValue, setTabValue] = useState<number>(getInitialTabValue());
  // Initialize isEditMode from sessionStorage when available, otherwise default to not view mode
  const [isEditMode, setIsEditMode] = useState<boolean>(() => {
    try {
      const stored = getEntityConfigTab();
      if (stored && typeof stored.isEdit === 'boolean') {
        return stored.isEdit;
      }
    } catch (e) {
      // ignore
    }
    return !isViewMode;
  });
  const [userClickedEdit, setUserClickedEdit] = useState<boolean>(() => {
    try {
      const stored = getEntityConfigTab();
      return !!(stored && stored.isEdit === true);
    } catch (e) {
      return false;
    }
  });
  const [progress, setProgress] = useState(0);
  const [isSaving, setIsSaving] = useState(false);
  const initialModeSetRef = useRef(false);
  const [originalPeriodSetupSaveStatus, setOriginalPeriodSetupSaveStatus] = useState<boolean | null>(null);
  
  // Ref for Modules component
  const modulesRef = useRef<ModulesRef>(null);

  // Keep track of previous tab to detect backward navigation between tabs
  const previousTabRef = useRef<number>(tabValue);
  
  // Modules state management (similar to period setup)
  const [modulesState, setModulesState] = useState<{
    isDataSaved: boolean;
    isDataModified: boolean;
    savedModules: string[];
    currentModules: string[];
  }>({
    isDataSaved: false,
    isDataModified: false,
    savedModules: [],
    currentModules: []
  });

  // Track if user has saved data in current session (not just loaded existing data)
  const [userHasSavedInSession, setUserHasSavedInSession] = useState(false);



  // Clear sessionStorage when navigating away from entity config pages
  useEffect(() => {
    if (!isEntityConfigurationPage(location.pathname)) {
      console.log('EntitySetup: Navigation detected, clearing sessionStorage');
       // Step through the navigation away from entity configuration 
      clearEntityConfigTab();
      try {
        // Remove any per-entity Modules draft stored in sessionStorage.
        // Key format: `entityConfigModules_<entityId>`.
        // This is safe to call even if no draft exists.
        if (entityId) {
          const draftKey = `entityConfigModules_${entityId}`;
          sessionStorage.removeItem(draftKey);
        }
      } catch (e) {
        // Ignore errors accessing sessionStorage. Browsers may block access
        // (e.g., in private mode or due to strict privacy settings), or the
        // code may run in a non-browser environment during server-side
        // rendering; in those cases we intentionally swallow the error so
        // it doesn't break navigation logic.
      }
      // Reset tab to 0 when not on entity config page
      if (tabValue !== 0) {
        setTabValue(0);
      }
    }
  }, [location.pathname, tabValue]);

  // Handle entity ID changes - clear storage if different entity
  useEffect(() => {
    const stored = getEntityConfigTab();
    if (stored && entityId && stored.entityId && stored.entityId !== entityId) {
      console.log('EntitySetup: Different entity detected, clearing sessionStorage');
       // Step through the case where we detect a different entity and clear storage
      clearEntityConfigTab();
      try {
        // Remove any draft modules saved for the previously-selected entity.
        // Drafts are stored with the key format `entityConfigModules_<entityId>`.
        // When switching entities we must clear the previous entity's draft
        // to avoid restoring data that belongs to a different entity.
        const draftKeyPrev = `entityConfigModules_${stored.entityId}`;
        sessionStorage.removeItem(draftKeyPrev);
      } catch (e) {
        // ignore errors (sessionStorage may be unavailable or key may not exist)
      }
      setTabValue(0);
    }
  }, [entityId]);

  // Add a periodic check to ensure we clear sessionStorage if user has navigated away
  useEffect(() => {
    const intervalId = setInterval(() => {
      const currentPath = window.location.pathname;
      if (!isEntityConfigurationPage(currentPath)) {
        console.log('EntitySetup: Periodic check detected navigation away, clearing sessionStorage');
         // Step through the periodic check when navigating away from entity configuration page
        clearEntityConfigTab();
        try {
          // Remove any per-entity Modules draft stored in sessionStorage.
          // Key format: `entityConfigModules_<entityId>`.
          // We ignore errors because sessionStorage may be unavailable
          // (eg. private browsing, strict privacy settings) or when
          // running in non-browser environments during SSR.
          if (entityId) {
            const draftKey = `entityConfigModules_${entityId}`;
            sessionStorage.removeItem(draftKey);
          }
        } catch (e) {
          // Ignore storage access errors.
        }
        if (tabValue !== 0) {
          setTabValue(0);
        }
      }
    }, 500); // Check every 0.5 seconds

    return () => clearInterval(intervalId);
  }, [tabValue]);

  // Custom setTabValue with sessionStorage integration
  const setTabValueWithStorage = (newTabValue: number) => {
    setTabValue(newTabValue);
    if (isEntityConfigurationPage(location.pathname)) {
      // Persist selected tab and edit-mode state for the current entity in sessionStorage.
      // Arguments:
      //  - newTabValue: index of the selected tab to restore later
      //  - entityId: optional entity identifier to scope the saved state to this entity
      //  - isEditMode: whether the UI is currently in edit mode for the entity
      // This enables restoring the same tab and edit state when the user returns.
      saveEntityConfigTab(newTabValue, entityId, isEditMode);
    }
  };

  // Persist isEditMode into session storage when it changes (or clear if not on entity page)
  useEffect(() => {
    if (isEntityConfigurationPage(location.pathname)) {
      saveEntityConfigTab(tabValue, entityId, isEditMode);
    } else {
       // Step through the case where we're trying to save edit mode but not on entity configuration page
      clearEntityConfigTab();
    }
  }, [isEditMode, tabValue, entityId, location.pathname]);

  // Reset userClickedEdit flag when switching tabs
  // This ensures that when navigating between tabs, the edit mode is determined
  // by useEditModeLogic based on data state, not by a stale user action flag.
  // The userClickedEdit flag should only be true when the user explicitly clicks Edit,
  // and should be cleared when changing tabs so each tab's edit mode is freshly determined.
  useEffect(() => {
    // NOTE: Do NOT clear `userClickedEdit` on every tab change. Clearing here
    // caused the explicit user Edit action to be lost when navigating into
    // the Planning sub-flow (Configure -> Planning Setup -> Back). Preserve
    // the user's clicked Edit flag until they either Save/Submit or navigate
    // away from the entity configuration entirely.
    previousTabRef.current = tabValue;
  }, [tabValue]);

  // If user navigates away from the Modules tab, ensure isEditMode is cleared
  useEffect(() => {
    if (tabValue !== 2 && isEditMode) {
      // If we're inside the Planning flow (navigating to planning-related routes)
      // we should NOT clear the edit mode. The planning flow is part of the
      // Modules configuration experience and navigating into/out of it must
      // preserve the edit state. We detect this by checking the current
      // pathname and the legacy planning session flag saved by the Modules
      // configure handler.
      try {
        const path = location.pathname || window.location.pathname;
        const planningHost = sessionStorage.getItem('planningHeaderHost');
        const isPlanningFlow = planningHost === 'true' || path.includes('/planning-entity-setup/');
        if (isPlanningFlow) {
          // Keep edit mode active when inside planning flow
          return;
        }
      } catch (e) {
        // ignore storage/path errors and fall through to clearing
      }
      setIsEditMode(false);
      try {
        // persist cleared edit flag
        saveEntityConfigTab(tabValue, entityId, false);
      } catch (e) {
        // ignore
      }
      // Clear any Modules draft when leaving the Modules tab (unless planning flow kept us)
      try {
        // Clear any Modules draft when leaving the Modules tab.
        // Draft key: `entityConfigModules_<entityId>`.
        // Swallow errors to avoid interfering with navigation logic
        // if sessionStorage is unavailable or blocked.
        if (entityId) {
          const draftKey = `entityConfigModules_${entityId}`;
          sessionStorage.removeItem(draftKey);
        }
      } catch (e) {
        // Ignore storage access errors.
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabValue]);

  return {
    tabValue,
    setTabValue: setTabValueWithStorage,
    isEditMode,
    setIsEditMode,
    userClickedEdit,
    setUserClickedEdit,
    progress,
    setProgress,
    isSaving,
    setIsSaving,
    initialModeSetRef,
    originalPeriodSetupSaveStatus,
    setOriginalPeriodSetupSaveStatus,
    modulesRef,
    modulesState,
    setModulesState,
    userHasSavedInSession,
    setUserHasSavedInSession,
  };
};
