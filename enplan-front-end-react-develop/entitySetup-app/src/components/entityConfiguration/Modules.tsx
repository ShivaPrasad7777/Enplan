import React, { useEffect, useState, useImperativeHandle, forwardRef, useRef } from 'react';
import { Box, Typography, Alert } from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import ModuleCard from './ModuleCard';
import { saveEntityConfigTab } from '../../utils/tabSessionStorage';
import { fetchModules, saveEntityModulesAction } from '../../store/Actions/entitySetupActions';
import { parseModulesJson } from '../../services/entitySaveService';
import { updateModulesConfiguration } from '../../services/moduleService';
import type { RootState } from '../../store/configureStore';
import './Modules.css';

interface ModulesProps {
  isEditMode?: boolean;
  entityId?: string;
  onModuleSave?: (modules: string[]) => void;
  onDataChange?: (modules: string[]) => void;
  allowToggleWhenNotEdit?: boolean;
}

export interface ModulesRef {
  saveModulesToEntity: () => Promise<void>;
  resetModules: () => void;
}

const Modules = forwardRef<ModulesRef, ModulesProps>(({ isEditMode = true, entityId, onModuleSave, onDataChange, allowToggleWhenNotEdit = false }, ref) => {
  const dispatch = useDispatch();
  // React Router hook used to navigate programmatically.
  // Call `navigate('/path')` to change routes (pushes a new history entry).
  // Keep this hook at component scope so handlers and callbacks can use it.
  const navigate = useNavigate();
  const { modules, loading, error } = useSelector((state: RootState) => state.entitySetup);
  const { items: entities } = useSelector((state: RootState) => state.entities);
  
  const [selectedModules, setSelectedModules] = useState<string[]>([]);
  const [validationMessage, setValidationMessage] = useState<string | null>(null);
  const hasLoadedSavedModules = useRef(false);
  const [showHorizontalScroll, setShowHorizontalScroll] = useState<boolean>(false);
  const [isHoveringScrollbarArea, setIsHoveringScrollbarArea] = useState<boolean>(false);

  // Only show horizontal scrollbar when content actually overflows
  useEffect(() => {
    const checkOverflow = () => {
      // Use a timeout to ensure DOM is fully rendered
      setTimeout(() => {
        const container = document.querySelector('.modules-scroll-container');
        if (container) {
          const hasHorizontalOverflow = container.scrollWidth > container.clientWidth;
          setShowHorizontalScroll(hasHorizontalOverflow);
        }
      }, 100);
    };

    // Check on mount and when modules change
    checkOverflow();
    
    // Also check on window resize
    window.addEventListener('resize', checkOverflow);
    return () => window.removeEventListener('resize', checkOverflow);
  }, [modules]);

  // Detect pointer position to show vertical scrollbar only when pointer is near right edge
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.currentTarget as HTMLDivElement;
    const rect = target.getBoundingClientRect();
    const distanceFromRight = rect.right - e.clientX;
    const threshold = 12; // px from right edge to consider "scrollbar area"
    const inArea = distanceFromRight >= 0 && distanceFromRight <= threshold;
    setIsHoveringScrollbarArea(inArea);
  };

  // Load modules from Redux store
  useEffect(() => {
    if (modules.length === 0 && !loading) {
      dispatch(fetchModules() as any);
    }
  }, [dispatch, modules.length, loading]);

  // Reset the loaded flag when entityId changes
  useEffect(() => {
    hasLoadedSavedModules.current = false;
  }, [entityId]);

  // Load saved modules from entity data when entity changes
  useEffect(() => {
    if (entityId && entities.length > 0 && !hasLoadedSavedModules.current) {
      const currentEntity = entities.find(e => e.id === entityId);
      // First, check for a sessionStorage draft saved when navigating to Planning
      try {
        const draftKey = `entityConfigModules_${entityId}`;
        const draft = sessionStorage.getItem(draftKey);
        if (draft) {
          const parsed = JSON.parse(draft) as string[];
          setSelectedModules(parsed ?? []);
          hasLoadedSavedModules.current = true;
          return;
        }
      } catch (e) {
        // ignore storage errors and fall back to entity data
      }

      if (currentEntity?.modules) {
        const savedModules = parseModulesJson(currentEntity.modules);
        // Update selected modules state
        setSelectedModules(savedModules);
      } else {
        // If no saved modules, reset to default state
        setSelectedModules([]);
      }

      hasLoadedSavedModules.current = true;
    }
  }, [entityId, entities]);


  // Validate modules when selection changes
  useEffect(() => {
    if (selectedModules?.length > 10) {
      setValidationMessage('Too many modules enabled. Consider enabling only necessary modules.');
    } else {
      setValidationMessage(null);
    }
  }, [selectedModules]);

  /**
   * Toggle a module locally.
   * - Updates component state for selected modules
   * - Notifies parent via `onDataChange`
   * - Does NOT persist to server (persist happens on explicit Save)
   *
   * @param moduleId - ID of the module to toggle
   * @param isEnabled - true to enable the module, false to disable
   */
  const handleToggle = async (moduleId: string, isEnabled: boolean) => {

    // Update local selected modules state
    let newSelectedModules: string[];
    if (isEnabled) {
      newSelectedModules = [...(selectedModules ?? []), moduleId];
    } else {
      newSelectedModules = (selectedModules ?? []).filter(id => id !== moduleId);
    }
    
    setSelectedModules(newSelectedModules);
    
    // Notify parent component of data change
    if (onDataChange) {
      onDataChange(newSelectedModules);
    }

    // Note: Do NOT persist toggles immediately for the Master entity here.
    // Changes should be saved only when the user clicks Save (handled by saveModulesToEntity).
  };

  // React Router hook that provides the current location object
  // (pathname, search, hash). Used to derive routing context
  // so navigation and path calculations reflect the active URL.
  const location = useLocation();
  // Helper to extract the application's base path from a pathname.
  // This is used for environments where the app is hosted under
  // a nested base route so navigation targets remain correct.
  const { getBasePathFromPathname } = require('../../pages/entitySetup/setupHelpers');

  /**
   * Navigate to module-specific configuration.
   * - For the 'Budgeting' module this routes to the Planning setup and
   *   persists transient UI state (draft toggles and active tab) to
   *   sessionStorage so returning preserves context.
   * - For other modules clears any planning draft and navigates as needed.
   *
   * @param moduleId - ID of the module to configure
   */
  const handleConfigure = (moduleId: string) => {
    const module = modules.find(m => m.id === moduleId);
    if (!entityId) {
      console.warn('EntityId not provided for Modules Configure navigation');
      return;
    }

    const basePath = getBasePathFromPathname(location.pathname) || '';

    if (module?.name === 'Budgeting') {
      const target = basePath ? `${basePath}/planning-entity-setup/${entityId}/modules` : `/entitySetup/planning-entity-setup/${entityId}/modules`;
      try {
        sessionStorage.setItem('planningHeaderHost', 'true');
        sessionStorage.setItem('planningEntityPath', target);
        // Persist current module toggles so they can be restored when returning
        try {
          const draftKey = `entityConfigModules_${entityId}`;
          sessionStorage.setItem(draftKey, JSON.stringify(selectedModules || []));
        } catch (e) {
          // ignore storage errors
        }
        // Ensure the Modules tab and edit mode are preserved when returning
        try {
          saveEntityConfigTab(2, entityId, true);
        } catch (e) {
          // ignore
        }
      } catch (e) {
        // ignore storage errors in SSR/test env
      }
      navigate(target);
      return;
    }

    console.log('Configure clicked for module:', moduleId);
    // Clear any modules draft when navigating to non-planning module configuration
    try {
      const draftKey = `entityConfigModules_${entityId}`;
      sessionStorage.removeItem(draftKey);
    } catch (e) {
      // ignore
    }
  };

  /**
   * Persist currently selected modules for the given entity.
   * - Dispatches a Redux action to save module list
   * - For 'Master' entity also updates module_permissions toggle switches
   * - Clears any session draft on successful save
   *
   * Throws an error when the save flow fails.
   */
  // Save modules to entity table
  const saveModulesToEntity = async () => {
    
    if (!entityId) {
      console.error('Entity ID is required to save modules');
      return;
    }

    try {
      const activeModules = selectedModules;
      
      // @ts-ignore - Redux Toolkit async action
      try {
        // Save modules to server
        await (dispatch(saveEntityModulesAction(entityId, activeModules)) as any);

        // Load modules from server on next fetch
        hasLoadedSavedModules.current = false;

        // Notify parent that save completed successfully
        if (onModuleSave) {
          onModuleSave(activeModules);
        }
        // Clear any session draft since we've saved the changes
        try {
          const draftKey = `entityConfigModules_${entityId}`;
          sessionStorage.removeItem(draftKey);
        } catch (e) {
          // ignore
        }
      } catch (err) {
        // Log error and propagate to UI for error handling
        console.error('Failed to save entity modules via action:', err);
        throw err;
      }
      
      // Additionally, for the Master entity we must persist the module toggle
      // state to the module_permissions.toggle_switch column. Do this here so
      // toggles are applied only after the user clicks Save.
      const currentEntity = entities.find(e => e.id === entityId);
      const entityLegalName = currentEntity?.legalBusinessName ?? currentEntity?.name ?? '';
      if (String(entityLegalName).toLowerCase() === 'master') {
        try {
          // Build payload: use modules from Redux and mark isEnabled by selectedModules
          const modulesPayload = modules.map(m => ({ id: m.id, isEnabled: selectedModules.includes(m.id) }));
          await updateModulesConfiguration(modulesPayload, entityId);
        } catch (err) {
          console.error('Failed to update module_permissions toggle_switch for Master entity:', err);
          // don't rethrow so UI saving flow isn't blocked
        }
      }
      
    } catch (error) {
      console.error('Failed to save modules to entity:', error);
      throw error;
    }
  };

  /**
   * Reset the selected modules to the saved state from the entity record.
   * - Reads the entity's saved modules and updates local state
   * - Notifies parent via `onDataChange`
   * - Clears any transient session draft
   */
  // Reset modules to saved state
  const resetModules = () => {
    if (entityId && entities.length > 0) {
      const currentEntity = entities.find(e => e.id === entityId);
      if (currentEntity?.modules) {
        const savedModules = parseModulesJson(currentEntity.modules);
        setSelectedModules(savedModules);
        
        // Notify parent component of data change
        if (onDataChange) {
          onDataChange(savedModules);
        }
      } else {
        setSelectedModules([]);
        
        // Notify parent component of data change
        if (onDataChange) {
          onDataChange([]);
        }
      }
      // Clear any session draft since we've reset to saved state
      try {
        const draftKey = `entityConfigModules_${entityId}`;
        sessionStorage.removeItem(draftKey);
      } catch (e) {
        // ignore
      }
    }
  };

  // Expose functions to parent component via ref
  useImperativeHandle(ref, () => ({
    saveModulesToEntity,
    resetModules
  }), [saveModulesToEntity, resetModules]);



  if (loading) {
    return null;
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Box sx={{ 
      p: 0,
      maxWidth: '100%',
      overflow: 'hidden',
    }}>
      {/* Instruction text - moved to top */}
      <Typography
        variant="body2"
        sx={{
          fontFamily: "'Inter Tight', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important",
          fontWeight: 400,
          fontStyle: 'normal',
          fontSize: '12px',
          color: '#5F6368',
          textAlign: 'left',
          lineHeight: '20px',
          mb: { xs: 1, sm: 1.5 },
          margin: '0px',
          textRendering: 'optimizeLegibility',
          fontFeatureSettings: '"kern" 1',
          WebkitFontFeatureSettings: '"kern"',
          MozFontFeatureSettings: '"kern"',
          fontKerning: 'normal',
        }}
      >
        Please select Module you want to enable in the system.
      </Typography>

      {/* Validation Message */}
      {validationMessage && (
        <Alert 
          severity={selectedModules.length === 0 ? "error" : "warning"} 
          sx={{ mb: 2 }}
        >
          {validationMessage}
        </Alert>
      )}

      {/* Modules List */}
      <Box 
        className={`modules-scroll-container ${isHoveringScrollbarArea ? 'show-scrollbar' : ''}`}
        onMouseEnter={() => setIsHoveringScrollbarArea(true)}
        onMouseMove={handleMouseMove}
        onMouseLeave={() => {
          setIsHoveringScrollbarArea(false);
        }}
        sx={{ 
          mb: { xs: 2, sm: 3 },
          // Allow the page/tab to control vertical scrolling; remove inner height constraints
          width: '100%',
          border: '0',
          borderRadius: 2,
          backgroundColor: '#fff',
          p: { xs: 1, sm: 1.5 },
          overflowX: 'hidden', // keep horizontal overflow hidden
          position: 'relative',
          marginLeft: 0,
          marginRight: 0,
          boxSizing: 'border-box',
        }}>
        {modules.length === 0 ? (
          <Box
            sx={{
              textAlign: 'center',
              py: { xs: 3, sm: 4 },
              color: '#666',
            }}
          >
            <Typography variant="body2" sx={{ fontSize: { xs: '11px', sm: '12px' } }}>
              No modules available
            </Typography>
          </Box>
        ) : (
          modules.map((module, index) => {
            const isEnabled = selectedModules?.includes(module.id) || false;
            return (
              <ModuleCard
                key={module.id && module.id !== "0" ? module.id : `module-${index}`}
                module={{
                  ...module,
                  isEnabled: isEnabled
                }}
                isEditMode={isEditMode}
                // allow toggling after save even if isEditMode is false
                allowToggleWhenNotEdit={allowToggleWhenNotEdit}
                onToggle={handleToggle}
                onConfigure={handleConfigure}
              />
            );
          })
        )}
      </Box>

      {/* Hover area removed; pointer position detection used instead */}

      {/* Horizontal Scrollbar - only shown when content actually overflows horizontally */}
      {showHorizontalScroll && isHoveringScrollbarArea && (
        <Box
          className="modules-horizontal-scroll"
          sx={{
            width: '100%',
            height: '8px',
            backgroundColor: '#f8f8f8',
            border: '1px solid #e0e0e0',
            borderRadius: '4px',
            mt: 1,
            position: 'relative',
            overflow: 'hidden',
            opacity: 0.7,
            transition: 'opacity 0.2s ease',
            '&:hover': {
              opacity: 1,
            },
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              left: '0px',
              width: '75%',
              height: '4px',
              backgroundColor: '#bdbdbd',
              borderRadius: '2px',
              transform: 'translateY(-50%)',
            }}
          />
          <Box
            sx={{
              position: 'absolute',
              top: '50%',
              right: '2px',
              width: '0',
              height: '0',
              borderLeft: '2px solid transparent',
              borderRight: '2px solid transparent',
              borderBottom: '4px solid #757575',
              transform: 'translateY(-50%) rotate(90deg)',
            }}
          />
        </Box>
      )}

    </Box>
  );
});

Modules.displayName = 'Modules';

export default Modules;
