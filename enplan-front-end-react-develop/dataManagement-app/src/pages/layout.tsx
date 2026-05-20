import React, { useEffect, useCallback, useRef } from 'react';
import { Box, Typography } from '@mui/material';
import CustomTooltip from 'commonApp/CustomTooltip';
import { useLocation, useNavigate } from 'react-router-dom';
import '../styles/overlayFix.css';
import './styles.scss';
import { Add, FetchUpload } from '@carbon/icons-react';
import ActionButton from 'commonApp/ActionButton';
import { useDispatch, useSelector } from 'react-redux';
import { fetchFlowProcessGroups } from '../store/Actions/nifiActions';
import HorizontalNavBar from "../components/HorizontalNavBar";
import TabNavigation from "../components/TabNavigation";
import { NavItem } from "../components/NavDropdownMenu";
import Footer from '../components/Footer';
import Panel from 'commonApp/Panel';
import TextField from 'commonApp/TextField';
import NotificationAlert from 'commonApp/NotificationAlert';
import type { AppDispatch, RootState } from '../store/configureStore';
import { TOOLTIP_CONFIG } from '../constants/tooltipStyles';
import { FLEX_COLUMN_LAYOUT, FLEX_FIXED_ITEM } from '../constants/layoutStyles';
import { initializeLayout } from './layoutInitialization';
import { isMenuOrInteractiveElement, isProcessGroupClick, isEditableElement, createProcessorSelectionHandler, createConnectionHandler } from './layoutHelpers';
import { createConnectionEndHandler } from './layoutProcessorHandlers';
import { calculateNewProcessGroupPosition, validateProcessGroupCreation, handleProcessGroupCreationSuccess } from './layoutProcessGroupHelpers';
import { createTabChangeHandler } from './layoutTabHelpers';
import { handleProcessGroupDeleteRefresh } from './layoutProcessGroupDeleteHelpers';
import { createLoadProcessGroupsEffect, createFetchProcessGroupEffect, createSyncProcessGroupsEffect } from './layoutEffectHelpers';
import { nifiApiService } from '../api/nifi/nifiApiService';
import { handleBoxClickAction, handleDeselectActiveBox, getBreadcrumbConfiguration, handleViewChangeAction } from './layoutHandlerHelpers';
import { createLayoutHandlers, createLayoutStateSetters, createLayoutActionHandlers } from './layoutHandlerSetup';
import { setupConnectionDraggingEffect } from './layoutConnectionHelpers';
import { handleCreateProcessGroupAction } from './layoutProcessGroupCreationHelpers';
import { handleContainerClickAction, handleContainerKeyDownAction } from './layoutContainerHelpers';
import { isProcessGroupSelected as checkProcessGroupSelected } from './layoutSelectionHelpers';
import { ProcessorsView, ProcessGroupsView, renderLoadingScreen, renderControllerServicesView } from './layoutRenderHelpers';
import { handlePasteProcessGroupAction } from './layoutPasteHelpers';
import { useLayoutProcessors } from './useLayoutProcessors';
// REFACTOR: Removed mergeCanvasItemsStable import - using deterministic layout now
import { useLayoutActionSetup, LayoutActionSetupState, LayoutActionSetupSetters, LayoutActionSetupCallbacks } from './layoutActionSetup';
import {
  handleStartProcessGroupAction,
  handleStopProcessGroupAction,
  handleEnableProcessGroupAction,
  handleDisableProcessGroupAction,
  ProcessGroupHandlerContext,
} from './layoutProcessGroupHandlers';
import { useLayoutState } from './useLayoutState';
const AddProcessorBrowser = React.lazy(() => import('../components/AddProcessorBrowser').catch(err => {
  console.error('Failed to load AddProcessorBrowser:', err);
  return { default: () => <div>AddProcessorBrowser failed to load</div> };
}));
const CreateConnectionModal = React.lazy(() => import('../components/CreateConnectionModal/CreateConnectionModal').catch(err => {
  console.error('Failed to load CreateConnectionModal:', err);
  return { default: () => <div>CreateConnectionModal failed to load</div> };
}));

// Extract helper to parse a parentGroupId from the path-style URL (/data-management/<id>)
export function extractParentGroupIdFromPath(pathname: string): string | undefined {
  try {
    const m = /\/data-management\/([^/]+)/.exec(pathname);
    return m?.[1] ? decodeURIComponent(m[1]) : undefined;
  } catch {
    return undefined;
  }
}

// Normalize NiFi connection shapes coming from different endpoints
export function normalizeConnection(c: any) {
  const comp = c?.component ?? c ?? {};
  const sourceId = comp?.source?.id ?? c?.source?.id ?? comp?.sourceId ?? c?.sourceId ?? '';
  const targetId = comp?.destination?.id ?? c?.destination?.id ?? comp?.destinationId ?? c?.destinationId ?? '';
  // Use Math.random for a non-security, UI-local identifier; cryptographic randomness not required.
  const id = c?.id ?? comp?.id ?? `${sourceId}-${targetId}-${Math.random().toString(36).slice(2, 9)}`; // NOSONAR - non-security id
  const relationships = comp?.selectedRelationships ?? c?.selectedRelationships ?? comp?.relationships ?? [];
  return { id, sourceId, targetId, relationships };
}

const Layout: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const location = useLocation();
  const navigate = useNavigate();
  const hasInitializedRef = useRef(false);
  const lastPathnameRef = useRef<string>('');
  const fetchingProcessGroupNameRef = useRef(false);
  const reconstructingHistoryRef = useRef(false);
  
  // All state management - extracted to custom hook
  const layoutState = useLayoutState();
  const { parentGroupId, setParentGroupId, selectedBoxName, setSelectedBoxName, selectedBoxId, setSelectedBoxId, isInsideProcessGroup, setIsInsideProcessGroup, currentProcessGroupName, setCurrentProcessGroupName, navigationHistory, setNavigationHistory, currentView, setCurrentView, loading, setLoading, submitEnabled, setSubmitEnabled, activeTab, setActiveTab, isSliderOpen, setIsSliderOpen, isProcessorSliderOpen, setIsProcessorSliderOpen, isProcessorConfigurationOpen, setIsProcessorConfigurationOpen, nameValue, setNameValue, nameValidationError, setNameValidationError, selectedParam, setSelectedParam, showDeleteWarning, setShowDeleteWarning, copyResponse, setCopyResponse, triggerConfigure, setTriggerConfigure, connections, setConnections, draggingConnection, setDraggingConnection, highlightedProcessorId, setHighlightedProcessorId, connectionModalOpen, setConnectionModalOpen, pendingConnection, setPendingConnection, processGroups, setProcessGroups } = layoutState;
  
  // Get process groups from Redux store
  const reduxProcessGroups = useSelector((state: RootState) => state.nifi.processGroups);

  // Processors state - extracted to custom hook to reduce complexity
  // REFACTOR: repositionProcessorsSideBySide removed (layout is always deterministic)
  const { processors, setProcessorsWithReposition } = useLayoutProcessors(
    dispatch,
    parentGroupId,
    loading,
    isInsideProcessGroup,
    connections
  );
  
  // Authentication and initialization on component mount or when route changes
  useEffect(() => {
    // Check if this is a new mount or route change to data-management
    const isDataManagementRoute = location.pathname.includes('/data-management');
    const pathnameChanged = lastPathnameRef.current !== location.pathname;
    
    // Initialize if:
    // 1. First time mounting (hasInitializedRef is false)
    // 2. Route changed to data-management (pathname changed and we're on data-management route)
    if (!hasInitializedRef.current || (pathnameChanged && isDataManagementRoute)) {
      hasInitializedRef.current = true;
      lastPathnameRef.current = location.pathname;
        // If URL contains a path-style parentGroupId (e.g. /data-management/<id>), prefer that.
        // Otherwise fall back to ?parentGroupId=... query param.
        const pathParentId = extractParentGroupIdFromPath(location.pathname);
        const search = location.search ?? (typeof window !== 'undefined' ? window.location?.search ?? '' : '');
        const params = new URLSearchParams(search);
        const qpParent = params.get('parentGroupId');
        const initialParentGroupId = pathParentId ?? qpParent;
        if (initialParentGroupId) {
          // Ensure layout enters process-group view when a parentGroupId is supplied
          setIsInsideProcessGroup(true);
        }
        initializeLayout(setParentGroupId, setLoading, initialParentGroupId);
    }
  }, [location.pathname, setParentGroupId, setLoading]);
  
  // Fetch existing process groups after authentication and parent group ID is available
  useEffect(() => {
    createLoadProcessGroupsEffect(loading, parentGroupId, isInsideProcessGroup, dispatch);
  }, [dispatch, parentGroupId, loading, isInsideProcessGroup]);

  // Global mouse move handler for connection dragging
  useEffect(() => {
    const cleanup = setupConnectionDraggingEffect(
      {
        draggingConnection,
        connections,
        connectionModalOpen,
        pendingConnection,
      },
      {
        setDraggingConnection,
        setHighlightedProcessorId,
        setPendingConnection,
        setConnectionModalOpen,
      }
    );
    return cleanup;
  }, [draggingConnection, connections, connectionModalOpen, pendingConnection]);

  // Fetch process group details when connection modal opens
  useEffect(() => {
    createFetchProcessGroupEffect(connectionModalOpen, parentGroupId);
  }, [connectionModalOpen, parentGroupId]);

  // NOTE: runtime workaround for overlays was removed per request.


  useEffect(() => {
    if (loading) return;
    if (!parentGroupId || !isInsideProcessGroup) return;
    if (currentProcessGroupName) return; // already populated
    if (fetchingProcessGroupNameRef.current) return; // avoid duplicate fetches

    let cancelled = false;
    fetchingProcessGroupNameRef.current = true;

    (async () => {
      try {
        const resp: any = await nifiApiService.getProcessGroup(parentGroupId);
        const name = resp?.component?.name ?? resp?.name;
        if (!cancelled && name) setCurrentProcessGroupName(name);
      } catch (err) {
        console.error('Failed to fetch process group name for header:', err);
      } finally {
        fetchingProcessGroupNameRef.current = false;
      }
    })();

    return () => {
      cancelled = true;
      fetchingProcessGroupNameRef.current = false;
    };
  }, [parentGroupId, isInsideProcessGroup, loading, currentProcessGroupName, setCurrentProcessGroupName]);

  // Reconstruct navigation history on page refresh
  useEffect(() => {
    if (loading) return;
    if (!parentGroupId || !isInsideProcessGroup) return;
    if (navigationHistory.length > 0) return; // already populated
    if (reconstructingHistoryRef.current) return; // avoid duplicate reconstruction

    let cancelled = false;
    reconstructingHistoryRef.current = true;

    (async () => {
      try {
        const rootId = await nifiApiService.getRootProcessGroupId();
        if (cancelled || parentGroupId === rootId) {
          reconstructingHistoryRef.current = false;
          return; // Don't build history for root
        }
        
        // Build the breadcrumb chain by traversing up the parent hierarchy
        const chain: Array<{ id: string; name: string }> = [];
        let currentId = parentGroupId;
        
        while (currentId && currentId !== rootId && !cancelled) {
          try {
            const resp: any = await nifiApiService.getProcessGroup(currentId);
            const name = resp?.component?.name ?? resp?.name;
            const parentId = resp?.component?.parentGroupId ?? resp?.parentGroupId;
            
            if (name && currentId) {
              // Add to the beginning of the chain (we're traversing bottom-up)
              chain.unshift({ id: currentId, name: name });
            }
            
            // Move to parent
            currentId = parentId;
            
            // Safety check to prevent infinite loops
            if (chain.length > 20) {
              console.warn('Navigation chain too deep, stopping reconstruction');
              break;
            }
          } catch (err) {
            console.error('Failed to fetch parent process group:', err);
            break;
          }
        }
        
        if (!cancelled && chain.length > 0) {
          setNavigationHistory(chain);
        }
      } catch (err) {
        console.error('Failed to reconstruct navigation history:', err);
      } finally {
        reconstructingHistoryRef.current = false;
      }
    })();

    return () => {
      cancelled = true;
      reconstructingHistoryRef.current = false;
    };
  }, [parentGroupId, isInsideProcessGroup, loading, navigationHistory, setNavigationHistory]);

  // Load and sync connections from server when inside a process group
  useEffect(() => {
    if (loading) return;

    let cancelled = false;

    (async () => {
      if (parentGroupId && isInsideProcessGroup) {
        try {
          const resp: any = await dispatch(fetchFlowProcessGroups({ parentGroupId, uiOnly: true }));
          const payload = getResponsePayload(resp);
          const serverConnections = payload?.processGroupFlow?.flow?.connections ?? [];

          const mappedConnections = serverConnections.map((c: any) => normalizeConnection(c)).filter((x: any) => x.sourceId && x.targetId);

          if (!cancelled) setConnections(mappedConnections);
        } catch (err) {
          console.error('Failed to load connections for process group', parentGroupId, err);
        }
      } else {
        // Clear connections when not inside a process group
        setConnections([]);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [dispatch, parentGroupId, isInsideProcessGroup, loading, setConnections]);

  // Helper: unify response payload extraction from thunks that may return { payload }
  const getResponsePayload = (resp: any) => (resp && typeof resp === 'object' && 'payload' in resp ? resp.payload : resp);

  // Helper: build the base path for data-management routes from a pathname
  const buildDataManagementBasePath = (pathname: string) => {
    const segments = pathname.split('/').filter(Boolean);
    const dmIndex = segments.indexOf('data-management');
    let base = pathname.replace(/\/$/, '');
    if (dmIndex >= 0) {
      base = '/' + segments.slice(0, dmIndex + 1).join('/');
    }
    return base;
  };

  // Processor positioning and loading logic is now in useLayoutProcessors hook
  
  // Sync Redux process groups to local state for display
  useEffect(() => {
    createSyncProcessGroupsEffect(reduxProcessGroups, setProcessGroups);
  }, [reduxProcessGroups]);

  
  // Derive tooltip slot props using optional chaining and nullish coalescing
  const _tooltipSlotProps = TOOLTIP_CONFIG.slotProps ?? {};
  const _tooltipSx = _tooltipSlotProps.tooltip?.sx ?? {};
  const handleSliderClose = () => {
    setIsSliderOpen(false);
    handleReset();
  };
  const handleReset = () => {
    // Clear the Name field
    setNameValue('');
    // Clear the Parameter Context selection
    setSelectedParam('');
    // Disable submit until form becomes valid again
    setSubmitEnabled(false);
    // Clear any existing inline validation message
    setNameValidationError('');
  };

  // Compute processors referenced by a pending connection once to avoid repeated finds
  const fromProcessor: any = pendingConnection ? processors.find((p: any) => p.id === pendingConnection.sourceId) ?? null : null;
  const toProcessor: any = pendingConnection ? processors.find((p: any) => p.id === pendingConnection.targetId) ?? null : null;

  // Move body class toggle for processor config into a useEffect to avoid side-effects during render
  useEffect(() => {
    if (typeof document === 'undefined') return;
    if (isProcessorConfigurationOpen) {
      document.body.classList.add('processor-config-open');
    } else {
      document.body.classList.remove('processor-config-open');
    }
    return () => {
      try {
        document.body.classList.remove('processor-config-open');
      } catch {}
    };
  }, [isProcessorConfigurationOpen]);

  // Refresh processors after creating a nested process group
  const refreshProcessorsAfterCreation = useCallback(async () => {
    if (!parentGroupId || !isInsideProcessGroup) return;
    
    try {
      const response = await dispatch(fetchFlowProcessGroups({ parentGroupId, uiOnly: true }));
      const payload = getResponsePayload(response);
      
      const rawProcessors = payload?.processGroupFlow?.flow?.processors || [];
      const rawProcessGroups = payload?.processGroupFlow?.flow?.processGroups || [];
      
      const { mapProcessorsForDisplay } = await import('../utils/processorMapper');
      const { mapProcessGroupsForDisplay } = await import('../utils/processGroupMapper');
      
      const mappedProcessors = mapProcessorsForDisplay(rawProcessors);
      const mappedProcessGroups = mapProcessGroupsForDisplay(rawProcessGroups);
      
      // Combine both processors and child process groups
      const allItems: any[] = [...mappedProcessors, ...mappedProcessGroups];
      
      // REFACTOR: Removed mergeCanvasItemsStable call
      // Deterministic layout (sort by name+id, grid positions) is applied automatically
      setProcessorsWithReposition(allItems);
      
      console.log('Processors view refreshed with new nested process group (deterministic layout)');
    } catch (error) {
      console.error('Failed to refresh processors after nested process group creation:', error);
    }
  }, [dispatch, parentGroupId, isInsideProcessGroup, setProcessorsWithReposition]);

  // Handle process group creation
  const handleCreateProcessGroup = useCallback(async () => {
    await handleCreateProcessGroupAction(
      {
        nameValue,
        parentGroupId,
        processGroups,
        selectedParam,
      },
      dispatch,
      {
        calculateNewProcessGroupPosition,
        validateProcessGroupCreation,
        handleProcessGroupCreationSuccess,
        setProcessGroups,
        handleReset,
        setIsSliderOpen,
        isInsideProcessGroup,
        // Pass the refresh function to the success handler so it can be called after creation (instead of directly here, to ensure it runs after the new group is actually created and available on the server).
        refreshProcessorsAfterCreation: refreshProcessorsAfterCreation,
      }
    );//we don't call refreshProcessorsAfterCreation directly here because we want to ensure it runs only after the new process group has been successfully created and is available on the server. By passing it to the success handler, we can control the timing more precisely.
  }, [nameValue, parentGroupId, processGroups, selectedParam, dispatch, setProcessGroups, isInsideProcessGroup, refreshProcessorsAfterCreation]);
  const handleTabChange = createTabChangeHandler(setActiveTab, setIsSliderOpen, setIsProcessorSliderOpen);

  // Refresh connections after update/delete
  const refreshConnections = useCallback(async () => {
    if (!parentGroupId || !isInsideProcessGroup) return;
    
    try {
      const resp: any = await dispatch(fetchFlowProcessGroups({ parentGroupId, uiOnly: true }));
      const payload = resp && typeof resp === 'object' && 'payload' in resp ? resp.payload : resp;
      const serverConnections = payload?.processGroupFlow?.flow?.connections ?? [];

      const mappedConnections = serverConnections
        .map((c: any) => normalizeConnection(c))
        .filter((x: any) => x.sourceId && x.targetId);

      setConnections(mappedConnections);
    } catch (err) {
      console.error('Failed to refresh connections:', err);
    }
  }, [dispatch, parentGroupId, isInsideProcessGroup, setConnections]);

  const handleBoxClick = (boxId: string, boxName: string) => {
    handleBoxClickAction(boxId, boxName, setSelectedBoxId, setSelectedBoxName);
  };

  // Handle click outside process groups to deselect
  const deselectActiveBox = () => {
    handleDeselectActiveBox(selectedBoxId, setSelectedBoxId, setSelectedBoxName);
  };

  const handleContainerClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const target = e.target as HTMLElement;
    handleContainerClickAction(target, isProcessGroupClick, isMenuOrInteractiveElement, deselectActiveBox);
  };

  const handleContainerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const target = event.target as HTMLElement;
    if (handleContainerKeyDownAction(target, event.key, isEditableElement, deselectActiveBox)) {
      event.preventDefault();
    }
  };

  // Handler setup - extracted
  const stateSetters = createLayoutStateSetters(
    setIsInsideProcessGroup,
    setCurrentProcessGroupName,
    setSelectedBoxId,
    setSelectedBoxName,
    setParentGroupId,
    //  Note: setProcessGroups is included here in case any handlers need to update the process groups list after actions like creation or deletion. This avoids needing to refactor the context interface later if we want to trigger a refresh of the process groups list from an action handler.
    setProcessorsWithReposition,
    setNavigationHistory
  );
  const actionHandlers = createLayoutActionHandlers();
  // Example of how to use the action handlers with the context - this is just one handler, others would be set up similarly. The actual handlers would be defined in layoutHandlerSetup and would contain the logic for each action.
  const { handleBoxDoubleClick, handleBreadcrumbClick: handleBreadcrumbClickBase } = createLayoutHandlers(
    stateSetters,
    actionHandlers,
    navigationHistory
  );
  
  // Wrap box double-click to update URL (deep-link) then invoke handler
  const wrappedHandleBoxDoubleClick = useCallback((boxId: string, boxName: string) => {
    try {
      // Build a path-style URL: prefer the '/data-management' base and append the id
      const base = buildDataManagementBasePath(location.pathname);
      const targetUrl = `${base}/${encodeURIComponent(boxId)}`;
      navigate(targetUrl, { replace: false });
    } catch (e) {
      // ignore navigate failures
    }
    handleBoxDoubleClick(boxId, boxName);
  }, [navigate, location.pathname, handleBoxDoubleClick]);

  // Wrap breadcrumb click handler to pass dispatch and update URL
  const handleBreadcrumbClick = useCallback(async (clickedIndex?: number) => {
    await handleBreadcrumbClickBase(dispatch, clickedIndex);
    try {
      // Build the URL based on which breadcrumb level was clicked
      const base = buildDataManagementBasePath(location.pathname);
      let newPath = base;
      
      // If clickedIndex is undefined or 0, navigate to root
      if (clickedIndex === undefined || clickedIndex === 0) {
        // Already at base, no need to append anything
      } else if (clickedIndex > 0 && navigationHistory && navigationHistory.length >= clickedIndex) {
        // Navigate to the intermediate level - append the group ID
        const targetGroup = navigationHistory[clickedIndex - 1]; // -1 because index 0 is root
        newPath = `${base}/${encodeURIComponent(targetGroup.id)}`;
      }
      
      navigate(newPath, { replace: true });
    } catch (e) {
      // ignore
    }
    // Note: the actual state updates for selected box and process group are handled in the base handler (handleBreadcrumbClickBase), so we don't need to do that here. This wrapper is just for URL synchronization.
  }, [handleBreadcrumbClickBase, dispatch, navigate, location.pathname, navigationHistory]);

  const handleViewChange = useCallback((view: 'main' | 'controller-services') => {
    handleViewChangeAction(view, setCurrentView);
  }, [setCurrentView]);

  // Helper to check if process group is selected
  const isProcessGroupSelected = useCallback((): boolean => {
    return checkProcessGroupSelected(selectedBoxId, selectedBoxName);
  }, [selectedBoxId, selectedBoxName]);

  // Helper to get breadcrumb configuration
  const getBreadcrumbConfig = () => {
    // This function can be expanded to compute additional breadcrumb properties if needed, but for now it simply returns the existing configuration based on current state.
    return getBreadcrumbConfiguration(isInsideProcessGroup, currentProcessGroupName, selectedBoxName, selectedBoxId, navigationHistory);
  };

  // Process group handlers - extracted
  const processGroupHandlerContext: ProcessGroupHandlerContext = {
    selectedBoxId,
    selectedBoxName,
    parentGroupId,
    dispatch,
    isInsideProcessGroup,
    processors,
    setProcessorsWithReposition,
    // Note: processGroups and setProcessGroups are included in context for potential use in handlers, even if not currently used by all handlers. This avoids needing to refactor the context interface if a handler later needs to update the process groups list after an action.
    processGroups,
    setProcessGroups,
  };

  const handleStartProcessGroup = async () => {
    await handleStartProcessGroupAction(processGroupHandlerContext);
  };

  const handleStopProcessGroup = async () => {
    await handleStopProcessGroupAction(processGroupHandlerContext);
  };

  const handleEnableProcessGroup = async () => {
    await handleEnableProcessGroupAction(processGroupHandlerContext);
  };

  const handleDisableProcessGroup = async () => {
    await handleDisableProcessGroupAction(processGroupHandlerContext);
  };

  // Handle paste from toolbar - extracted to reduce complexity
  const handlePasteProcessGroup = async () => {
    console.log('[PASTE] Paste triggered from navbar, copyResponse:', copyResponse);
    await handlePasteProcessGroupAction({
      copyResponse,
      parentGroupId,
      isInsideProcessGroup,
      dispatch,
      setCopyResponse,
      setProcessGroups,
      processGroups,
      setProcessorsWithReposition,
    });
  };

  // Action handlers setup - extracted
  const actionState: LayoutActionSetupState = {
    isInsideProcessGroup,
    selectedBoxId,
    selectedBoxName,
    parentGroupId,
    processors,
    processGroups,
    isProcessGroupSelected,
  };
  const actionSetters: LayoutActionSetupSetters = {
    setShowDeleteWarning,
    setTriggerConfigure: (updater: (prev: number) => number) => {
      setTriggerConfigure(updater);
    },
    setProcessorsWithReposition,
    dispatch,
    setSelectedBoxId,
    setSelectedBoxName,
    setCopyResponse,
    setProcessGroups,
  };
  const actionCallbacks: LayoutActionSetupCallbacks = {
    handleViewChange,
    handlePasteProcessGroup,
    handleStartProcessGroup,
    handleStopProcessGroup,
    handleEnableProcessGroup,
    handleDisableProcessGroup,
  };
  const {
    handleCopyProcessor,
    handleToolbarAction,
    handleDeleteConfirm,
    handleDeleteCancel,
  } = useLayoutActionSetup(actionState, actionSetters, actionCallbacks);

  // Handle delete from ProcessGroupBox dropdown menu
  const handleProcessGroupDelete = useCallback(async (deletedId?: string) => {
    console.log('Process group or processor deleted, refreshing list...');
    // If a specific ID was deleted, remove it immediately from local state for instant UI feedback
    if (deletedId) {
      if (isInsideProcessGroup) {
        // If we're inside a process group and a processor was deleted, refresh processors
        await handleProcessGroupDeleteRefresh(
          parentGroupId,
          isInsideProcessGroup,
          dispatch,
          setProcessorsWithReposition,
          deletedId
        );
      } else {
        // For top-level process groups, remove the group locally for immediate feedback
        setProcessGroups((prev) => prev.filter((g) => g.id !== deletedId));
        console.log('[DELETE] Process group removed from local state:', deletedId);
        // Note: Not refreshing from server to avoid shuffling
      }
      return;
    }

    // No specific ID provided — handle as before (likely a processor delete using selectedBoxId)
    const processorId = selectedBoxId ?? undefined;
    await handleProcessGroupDeleteRefresh(
      parentGroupId,
      isInsideProcessGroup,
      dispatch,
      setProcessorsWithReposition,
      processorId // Pass the deleted processor ID
    );
  }, [parentGroupId, isInsideProcessGroup, dispatch, setProcessorsWithReposition, selectedBoxId]);

  // Handle copy from ProcessGroupBox dropdown menu
  const handleProcessGroupCopy = async () => {
    console.log('Process group copied, refreshing list...');
    if (!parentGroupId) {
      console.error('Parent group ID not available');
      return;
    }
    try {
      // Refresh the process groups list after copy
      await dispatch(fetchFlowProcessGroups({
        parentGroupId: parentGroupId,
        uiOnly: true
      }));
      console.log('Process groups list refreshed');
    } catch (error) {
      console.error('Failed to refresh process groups:', error);
    }
  };

  // Removed handleBackgroundClick - box name persists until another box is clicked
  // Restored navItems for navigation bar
    const navItems: NavItem[] = [
      { label: "Home", path: "/" },
      { label: "Summary", path: "/summary" },
      { label: "Counters", path: "/counters" },
      { label: "Bulletin Board", path: "/bulletin" },
      { label: "Data Provenance", path: "/provenance" },
      { label: "Controller Settings", path: "/controller" },
      { label: "Parameter Contexts", path: "/parameter-contexts" },
      { label: "Flow Configuration History", path: "/flow-configuration-history" },
      { label: "Node Status History", path: "/node-status-history" },
      { label: "Templates", path: "/templates" },
    ];
  
  // Check if we're running within the admin app
  const isInAdminApp = window.location.pathname.includes('/data-management');

  // Show loading screen during authentication
  if (loading) {
    return renderLoadingScreen(isInAdminApp);
  }

  // Render Controller Services view if active (full page replacement)
  if (currentView === 'controller-services') {
    return renderControllerServicesView(isInAdminApp, navItems, setCurrentView);
  }

  return (
    <>
      <div style={{ 
        ...FLEX_COLUMN_LAYOUT,
        height: isInAdminApp ? '100%' : '100vh',
        maxHeight: isInAdminApp ? '100%' : '100vh',
      }}>
        {/* Navigation Bar */}
        <HorizontalNavBar navItems={navItems} visibleCount={6} />
        {/* Tab Navigation with Breadcrumb */}
        <TabNavigation 
          activeTab={activeTab}
          onTabChange={handleTabChange}
          // Conditionally enable breadcrumb clicks only when inside a process group
          onToolbarAction={(action: string) => { void handleToolbarAction(action); }}
          onBreadcrumbClick={isInsideProcessGroup ? ((index?: number) => { void handleBreadcrumbClick(index); }) : undefined}
          breadcrumb={getBreadcrumbConfig()}
          isInsideProcessGroup={isInsideProcessGroup}
          // Pass the currently selected box id so TabNavigation can read the
          // element's `data-disabled` attribute and subscribe to runtime
          // disabled-state events. This keeps the global toolbar in sync
          // with per-box enable/disable actions.
          selectedBoxId={selectedBoxId}
        />
        {/* Body */}
        <div style={{ 
          flex: '1 1 auto',
          overflow: 'hidden',
          minHeight: 0,
          position: 'relative'
        }}>
          <button 
            type="button"
            style={{ 
              height: '100%', 
              width: '100%',
              border: 'none',
              background: 'transparent',
              padding: 0,
              margin: 0,
              cursor: 'default',
              outline: 'none'
            }}
            onClick={handleContainerClick}
            onKeyDown={handleContainerKeyDown}
            aria-label="Process group canvas area"
          >
            {/* Body class for processor overlay is managed by effect */}
            {isInsideProcessGroup ? (
              <ProcessorsView
                processors={processors}
                connections={connections}
                selectedBoxId={selectedBoxId}
                triggerConfigure={triggerConfigure}
                parentGroupId={parentGroupId}
                draggingConnection={draggingConnection}
                highlightedProcessorId={highlightedProcessorId}
                setSelectedBoxId={setSelectedBoxId}
                setSelectedBoxName={setSelectedBoxName}
                setDraggingConnection={setDraggingConnection}
                setHighlightedProcessorId={setHighlightedProcessorId}
                setIsProcessorConfigurationOpen={setIsProcessorConfigurationOpen}
                handleCopyProcessor={handleCopyProcessor}
                connectionEndHandler={createConnectionEndHandler(
                  draggingConnection,
                  connections,
                  setDraggingConnection,
                  setHighlightedProcessorId,
                  setPendingConnection,
                  setConnectionModalOpen
                )}
                isProcessorConfigurationOpen={isProcessorConfigurationOpen}
                onConnectionUpdate={refreshConnections}
                onDelete={(deletedId?: string) => { void handleProcessGroupDelete(deletedId); }}
                setProcessorsWithReposition={setProcessorsWithReposition}
                onProcessGroupDoubleClick={wrappedHandleBoxDoubleClick} // Enable navigation into nested process groups
                setCopyResponse={setCopyResponse} // [CHANGE] 2026-04-16: Pass setCopyResponse to ProcessorsView for dropdown copy-paste fix
              />
            ) : (
              <ProcessGroupsView
                processGroups={processGroups}
                onBoxClick={handleBoxClick}
                onBoxDoubleClick={wrappedHandleBoxDoubleClick}
                onDelete={handleProcessGroupDelete}
                onCopy={handleProcessGroupCopy}
                setCopyResponse={setCopyResponse}
                parentGroupId={parentGroupId ?? undefined}
                selectedBoxId={selectedBoxId}
                triggerConfigure={triggerConfigure}
              />
            )}
          </button>
        </div>
        {/* Footer */}
        <div style={FLEX_FIXED_ITEM}>
          <Footer />
        </div>
      </div>
      <Panel
        isOpen={isSliderOpen}
        onClose={handleSliderClose}
        title="Create Process Group"
        resetButtonLabel="Reset"
        submitButtonLabel="Submit"
        onReset={handleReset}
        // [CHANGE] 2026-04-16: Wrap handleCreateProcessGroup in an anonymous function to avoid passing the event object from the Panel's internal button click as an argument to our handler, which doesn't expect it.
        onSubmit={() => { void handleCreateProcessGroup(); }}
        showResetButton={true} // show Reset action in the panel footer
        showSubmitButton={true} // show Submit action in the panel footer
        submitButtonDisabled={!submitEnabled} // control Submit enabled state from form validation
      >
        <Box sx={{ flex: 1, overflowY: 'auto', padding: '0px' }}>
          <Box sx={{ marginBottom: '24px' }}>
            {/* TextField wrapper with browse button - positions the browse icon relative to the input */}
            <Box sx={{ position: 'relative', '& .MuiOutlinedInput-root': { borderRadius: '8px' } }}>
              <TextField
                label="Name" // visible label for the Name field
                value={nameValue}
                onChange={(value: string) => {
                  setNameValue(value);
                  // Trim whitespace to validate non-empty, meaningful input
                  const trimmedValue = value.trim();
                  if (value && !trimmedValue) {
                    // Input consists only of whitespace -> show validation
                    setNameValidationError('Please enter a valid name');
                    setSubmitEnabled(false);
                  } else if (trimmedValue) {
                    // Valid non-whitespace input
                    setNameValidationError('');
                    setSubmitEnabled(true);
                  } else {
                    // Empty input -> keep submit disabled
                    setNameValidationError('');
                    setSubmitEnabled(false);
                  }
                }}
                placeholder="Name"
                required={true}
                fullWidth={true}
                size="small"
              />

              {/* Browse button placed absolutely so it aligns with the input's right edge */}
              <CustomTooltip title="Browse" placement="bottom">
                <span style={{
                  position: 'absolute',
                  top: '28px', // pixel-aligned to vertically center with the input control
                  right: '0.5px',
                  display: 'inline-block'
                }}>
                <ActionButton
                  onClick={() => {}}
                  disableRipple
                  disabled={true}
                  tabIndex={-1}
                  sx={{
                    width: '29px',
                    height: '28.5px',
                    minWidth: '29px',
                    backgroundColor: '#F8F8F8',
                    border: '1px solid #E0E0E0',
                    borderLeft: 'none',
                    borderRadius: '0 8px 8px 0',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxSizing: 'border-box',
                    cursor: 'not-allowed',
                    opacity: 0.4,
                    '& .MuiTouchRipple-root': { display: 'none' },
                  }}
                  icon={<FetchUpload size={15} style={{ color: '#5F6368', backgroundColor: 'transparent', display: 'block', minWidth: '14px', minHeight: '14px' }} />}
                />
              </span>
            </CustomTooltip>
            </Box>

            {/* Inline validation message: rendered only when there is an error (avoids extra spacing when not present) */}
            {nameValidationError && (
              <Box sx={{ marginTop: '4px' }}>
                <Typography 
                  sx={{ 
                    color: '#d32f2f', 
                    fontSize: '0.75rem',
                    marginLeft: '14px'
                  }}
                >
                  {nameValidationError}
                </Typography>
              </Box>
            )}
          </Box>

          <Box sx={{ marginBottom: '24px' }}>
            <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: '0px' }}>
              <Box sx={{ width: '320px', flexShrink: 0 }}>
                <TextField
                  label="Parameter Context"
                  value={selectedParam}
                  onChange={(value: string) => setSelectedParam(value)}
                  placeholder="Parameter Context"
                  required={false}
                  fullWidth={true}
                  size="small"
                  width="320px"
                  readOnly={true}
                />
              </Box>

              <CustomTooltip
                title="Add Parameter Context"
                placement="bottom"
                slotProps={{
                  ..._tooltipSlotProps,
                  tooltip: {
                    sx: {
                      ..._tooltipSx,
                      borderRadius: '7px',
                    },
                  },
                }}
              >
                <span style={{ display: 'inline-block' }}>
                  <ActionButton
                    onClick={() => {}}
                    disableRipple
                    disabled={true}
                    tabIndex={-1}
                    sx={{
                      width: '30px',
                      height: '30px',
                      minWidth: '30px',
                      backgroundColor: 'transparent',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'not-allowed',
                      flexShrink: 0,
                      marginTop: '24px',
                      marginLeft: '4px',
                      opacity: 0.4,
                      '& .MuiTouchRipple-root': { display: 'none' },
                    }}
                    icon={<Add size={25} style={{ color: '#666' }} />}
                  />
                </span>
              </CustomTooltip>
            </Box>
          </Box>
        </Box>
      </Panel>

      {/* Delete Warning Notification */}
      <NotificationAlert
        open={showDeleteWarning}
        variant="warning"
        title="Warning"
        message={`Are you sure you want to delete the process group "${selectedBoxName}"? Note: This action cannot be undone.`}
        onClose={handleDeleteCancel}
        actions={[
          {
            label: 'Cancel',
            onClick: handleDeleteCancel,
            emphasis: 'secondary',
          },
          {
            label: 'Accept',
            // [CHANGE] 2026-04-16: Wrap handleDeleteConfirm in an anonymous function to avoid passing the event object from the button click as an argument to our handler, which doesn't expect it.
            onClick: () => { void handleDeleteConfirm(); },
            emphasis: 'primary',
          },
        ]}
      />

      {/* Processor Browser - Uses AddProcessorBrowser from common-app pattern */}
      <React.Suspense fallback={<div>Loading...</div>}>
        <AddProcessorBrowser
          open={isProcessorSliderOpen}
          onClose={() => setIsProcessorSliderOpen(false)}
                parentGroupId={parentGroupId ?? undefined}
          existingProcessorsCount={processors.length}
                onSelectProcessor={createProcessorSelectionHandler(
            setIsProcessorSliderOpen,
            setProcessorsWithReposition,
            parentGroupId,
            isInsideProcessGroup,
            // Note: we pass the full list of processors to the handler so it can check for name collisions and generate a unique name for the new processor. This avoids needing to refetch the processors list after selection just to get the new processor's name.
            dispatch
          )}
        />
      </React.Suspense>

      {/* Create Connection Modal */}
      <React.Suspense fallback={<div>Loading...</div>}>
          <CreateConnectionModal
          open={connectionModalOpen}
          onClose={() => {
            setConnectionModalOpen(false);
            setPendingConnection(null);
          }}
          onAdd={createConnectionHandler(
            pendingConnection,
            parentGroupId,
            connections,
            setConnections,
            setProcessorsWithReposition,
            setConnectionModalOpen,
            setPendingConnection
          )}
          fromProcessor={fromProcessor}
          toProcessor={toProcessor}
          groupName={currentProcessGroupName ?? 'NiFi Flow'}
        />
      </React.Suspense>

    </>
  );
};

export default Layout;