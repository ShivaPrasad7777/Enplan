import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Container, Box } from '@mui/material';
import { AgGridReact } from 'ag-grid-react';
import 'ag-grid-community/styles/ag-grid.css';
import 'ag-grid-community/styles/ag-theme-alpine.css';
import { Edit, Flash, TrashCan, Document, FlashOff, Renew, ArrowLeft, Add } from '@carbon/icons-react';
import { formatTime } from 'commonApp/timeUtils';
import './ControllerServices.scss';
import GridStyles from '../components/Grid/GridStyles';

// Import AgGridShell from common-app with fallback
const AgGridShell = React.lazy(() => import('commonApp/AgGridShell').catch(err => {
  console.error('Failed to load AgGridShell from common-app:', err);
  return { 
    default: () => (
      <div className="controller-services__loading-fallback">
        <CircularLoader 
          variant="content"
          backgroundColor="transparent"
          activeColor="#0f62fe"
          speed={1}
          size={20}
        />
      </div>
    )
  };
}));

const HeaderBar = React.lazy(() => import('commonApp/HeaderBar').catch(err => {
  console.error('Failed to load HeaderBar:', err);
  return { default: () => <div>HeaderBar failed to load</div> };
}));

const CustomTooltip = React.lazy(() => import('commonApp/CustomTooltip').catch(err => {
  console.error('Failed to load CustomTooltip:', err);
  return { default: ({ children }: any) => children };
}));

import ActionButton from 'commonApp/ActionButton';
import ButtonComposer from 'commonApp/ButtonComposer';

// Lazy-load `CircularLoader`. If the dynamic import fails (for example in
// test environments or when `commonApp` isn't available), log the error and
// return a no-op component so the UI doesn't break.
// NOTE: we intentionally return `null` for the fallback component because we
// do not want any fallback text or placeholder rendered in the UI; returning
// `null` ensures nothing is displayed.
const CircularLoader = React.lazy(() => import('commonApp/CircularLoader').catch(err => {
  console.error('Failed to load CircularLoader:', err);
  return { default: () => null };
}));

import { nifiApiService } from '../api/nifi/nifiApiService';
import { createControllerServicesColumnDefs, createControllerServicesDefaultColDef, createControllerServicesGridOptions } from '../utils/controllerServicesColumns';
import { COMMON_CONTAINER_STYLES } from '../constants/layoutStyles';
import AddControllerServiceBrowser from '../components/AddControllerServiceBrowser';
import EnableDisableControllerServiceDrawer from '../components/EnableDisableControllerServiceDrawer';
import EditControllerServiceDrawer from '../components/EditControllerServiceDrawer';

const ErrorBoundary = React.lazy(() => import('commonApp/ErrorBoundary').catch(err => {
  console.error('Failed to load ErrorBoundary:', err);
  return { default: ({ children }: any) => children };
}));

// Controller Services interface based on NiFi API
interface ControllerService {
  id: string;
  name: string;
  type: string;
  bundle: {
    group: string;
    artifact: string;
    version: string;
  };
  state: string;
  scope: string;
  properties?: Record<string, any>;
  descriptors?: Record<string, any>;
}

// Use shared styles from constants
const CONTROLLER_SERVICES_STYLES = COMMON_CONTAINER_STYLES;


interface ControllerServicesProps {
  onBack?: () => void;
}

const ControllerServices: React.FC<ControllerServicesProps> = ({ onBack }) => {
  const gridRef = useRef<AgGridReact>(null);
  const [controllerServices, setControllerServices] = useState<ControllerService[]>([]);
  // Ref to always access the latest controllerServices without causing re-renders
  const controllerServicesRef = useRef<ControllerService[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true); // Loading state for initial data fetch
  const [isAddServiceDrawerOpen, setIsAddServiceDrawerOpen] = useState(false);
  const [isEnableDisableDrawerOpen, setIsEnableDisableDrawerOpen] = useState(false);
  const [selectedServiceForAction, setSelectedServiceForAction] = useState<ControllerService | null>(null);
  const [enableDisableAction, setEnableDisableAction] = useState<'enable' | 'disable'>('disable');
  const [isEditDrawerOpen, setIsEditDrawerOpen] = useState(false);
  const [selectedServiceForEdit, setSelectedServiceForEdit] = useState<ControllerService | null>(null);
  const [currentTime, setCurrentTime] = useState<string>(() => formatTime());

  // Simple test data first
  const testData = [
    {
      id: "test-1",
      name: "Test Service 1",
      type: "Test Type",
      bundle: { group: "test", artifact: "test", version: "1.0" },
      state: "ENABLED",
      scope: "Test"
    },
    {
      id: "test-2", 
      name: "Test Service 2",
      type: "Another Type",
      bundle: { group: "test", artifact: "test", version: "1.0" },
      state: "DISABLED",
      scope: "Test"
    }
  ];

  // Fetch controller services function (extracted for reuse)
  const fetchControllerServices = React.useCallback(async (showLoading = false) => {
    if (showLoading) {
      setIsLoading(true);
    }
    try {
      console.log('=== Fetching controller services ===');
      const data = await nifiApiService.getControllerServices();
      console.log('Raw API response:', data);
      
      // Transform the data to match our interface
      // Use validationStatus (INVALID) as priority over run state
      const transformedData = data.controllerServices?.map((service: any) => {
        const validationStatus = String(service?.status?.validationStatus ?? '').toUpperCase();
        let effectiveState: string;
        if (validationStatus === 'INVALID') {
          effectiveState = 'INVALID';
        } else {
          effectiveState = service?.component?.state || service?.status?.runStatus || 'Unknown';
        }

        const transformed = {
          id: service.component?.id || service.id,
          name: service.component?.name || service.name || 'Unknown',
          type: service.component?.type || service.type || 'Unknown',
          bundle: service.component?.bundle || { group: 'Unknown', artifact: 'Unknown', version: 'Unknown' },
          state: effectiveState,
          scope: service.component?.scope || 'Flow'
        };
        console.log('Transformed service:', transformed.id, transformed.name, 'effectiveState:', effectiveState, 'validationStatus:', validationStatus);
        return transformed;
      }) ?? [];
      
      console.log('✅ Transformed controller services data:', transformedData);
      console.log('Service IDs:', transformedData.map((s: ControllerService) => s.id));
      setControllerServices(transformedData);
      
      // Close drawer if open (service list has changed)
      if (isEnableDisableDrawerOpen) {
        console.log('Service list refreshed, closing drawer');
        setIsEnableDisableDrawerOpen(false);
        setSelectedServiceForAction(null);
      }
    } catch (err: any) {
      console.error('❌ Failed to fetch controller services:', err);
      
      // Fall back to test data if API fails
      console.log('Using test data as fallback');
      setControllerServices(testData);
    } finally {
      if (showLoading) {
        setIsLoading(false);
      }
    }
  }, [isEnableDisableDrawerOpen]);

  // Keep ref in sync with state
  useEffect(() => {
    controllerServicesRef.current = controllerServices;
  }, [controllerServices]);

  // Fetch controller services on mount
  useEffect(() => {
    fetchControllerServices(true); // Show loading state on initial fetch
  }, []); // Only run on mount

  // Update time every second (like main footer)
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(formatTime());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Update time when controller services change
  useEffect(() => {
    if (controllerServices.length > 0) {
      setCurrentTime(formatTime());
    }
  }, [controllerServices]);

  // Monitor drawer state changes for debugging
  useEffect(() => {
    console.log('=== Drawer State Changed ===');
    console.log('isEnableDisableDrawerOpen:', isEnableDisableDrawerOpen);
    console.log('selectedServiceForAction:', selectedServiceForAction ? {
      id: selectedServiceForAction.id,
      name: selectedServiceForAction.name,
      state: selectedServiceForAction.state
    } : null);
    console.log('enableDisableAction:', enableDisableAction);
    console.log('controllerServices count:', controllerServices.length);
  }, [isEnableDisableDrawerOpen, selectedServiceForAction, enableDisableAction, controllerServices.length]);

  // Column definitions - full structure
  const columnDefs = useMemo(() => createControllerServicesColumnDefs(), []);
  const defaultColDef = useMemo(() => createControllerServicesDefaultColDef(), []);

  // Helper function to handle enable/disable actions
  const handleEnableDisable = React.useCallback(async (id: string, action: 'enable' | 'disable', event?: React.MouseEvent) => {
    if (event) {
      event.preventDefault();
      event.stopPropagation();
    }
    
    console.log(`=== handle${action === 'enable' ? 'Start' : 'Stop'} called ===`);
    console.log('Service ID:', id);
    
    // Use ref to get the latest controllerServices
    const currentServices = controllerServicesRef.current;
    
    // If services list is empty, try to fetch it
    if (!currentServices || currentServices.length === 0) {
      console.warn('Controller services list is empty. Attempting to fetch...');
      await fetchControllerServices();
      
      // After fetch, the ref will be updated; try to find service again
      const updatedServices = controllerServicesRef.current;
      const service = updatedServices.find(s => s.id === id);
      if (service) {
        setSelectedServiceForAction(service);
        setEnableDisableAction(action);
        setIsEnableDisableDrawerOpen(true);
      } else {
        console.error(`❌ Service not found after fetch (ID: ${id})`);
      }
      return;
    }
    
    // Find the service by ID
    const service = currentServices.find(s => {
      const matches = s.id === id;
      if (!matches) {
        console.log(`Service ID mismatch: looking for "${id}", found "${s.id}"`);
      }
      return matches;
    });
    
    console.log('Service lookup result:', service);
    console.log('Available service IDs:', currentServices.map(s => s.id));
    
    if (service) {
      const actionText = action === 'enable' ? 'enable' : 'disable';
      console.log(`✅ Service found, opening drawer for ${actionText}`);
      console.log('Service details:', {
        id: service.id,
        name: service.name,
        state: service.state,
        type: service.type
      });
      setSelectedServiceForAction(service);
      setEnableDisableAction(action);
      setIsEnableDisableDrawerOpen(true);
      console.log('Drawer state updated: isEnableDisableDrawerOpen = true');
    } else {
      const errorMsg = `Service not found (ID: ${id}). Available IDs: ${currentServices.map(s => s.id).join(', ')}`;
      console.error('❌', errorMsg);
    }
  }, [fetchControllerServices]);

  // Action handlers - wrapped in useCallback to ensure stable references
  const handleStart = React.useCallback(async (id: string, event?: React.MouseEvent) => {
    return handleEnableDisable(id, 'enable', event);
  }, [handleEnableDisable]);

  const handleStop = React.useCallback(async (id: string, event?: React.MouseEvent) => {
    return handleEnableDisable(id, 'disable', event);
  }, [handleEnableDisable]);

  const handleConfigure = React.useCallback((id: string) => {
    console.log('Configure controller service:', id);
    
    // Use ref to get the latest controllerServices
    const currentServices = controllerServicesRef.current;
    
    // Find the service by ID
    const service = currentServices.find(s => s.id === id);
    
    if (service) {
      console.log('✅ Service found, opening edit drawer');
      console.log('Service details:', {
        id: service.id,
        name: service.name,
        state: service.state,
        type: service.type
      });
      setSelectedServiceForEdit(service);
      setIsEditDrawerOpen(true);
    } else {
      console.error('❌ Service not found (ID:', id, ')');
    }
  }, []);


  // Add Controller Service handlers
  const handleOpenAddServiceDrawer = () => {
    setIsAddServiceDrawerOpen(true);
  };

  const handleCloseAddServiceDrawer = () => {
    setIsAddServiceDrawerOpen(false);
  };

  const handleSelectService = (service: any) => {
    console.log('Selected service:', service);
    // Service creation is handled by AddControllerServiceBrowser component
    // This callback is called after successful creation to refresh the list
    setIsAddServiceDrawerOpen(false);
    // Refresh the controller services list
    fetchControllerServices();
  };

  const handleCloseEnableDisableDrawer = () => {
    console.log('Closing enable/disable drawer');
    setIsEnableDisableDrawerOpen(false);
    setSelectedServiceForAction(null);
    setEnableDisableAction('disable'); // Reset to default
    console.log('Drawer state reset');
  };

  const handleEnableDisableConfirm = async () => {
    // Refresh the controller services list after enable/disable
      await fetchControllerServices(); // Refresh controller services
  };

  const handleCloseEditDrawer = () => {
    console.log('Closing edit drawer');
    setIsEditDrawerOpen(false);
    setSelectedServiceForEdit(null);
  };

  const handleEditConfirm = async () => {
    // Refresh the controller services list after edit
      await fetchControllerServices(); // Refresh controller services
  };

  // Action renderer - wrapped in useCallback to ensure stable references
  // Helper to derive flags and UI info from service state
  const deriveToggleInfo = (stateUpper: string, canEnable: boolean, canDisable: boolean) => {
    const ToggleIcon = stateUpper === 'ENABLED' ? FlashOff : Flash;
    if (stateUpper === 'ENABLED') {
      return {
        ToggleIcon,
        toggleIconColor: canDisable ? '#6c757d' : '#9e9e9e',
        toggleTooltip: canDisable ? 'Disable' : 'Disable (not available)',
        toggleDisabled: !canDisable
      };
    }
    return {
      ToggleIcon,
      toggleIconColor: canEnable ? '#6c757d' : '#9e9e9e',
      toggleTooltip: canEnable ? 'Enable' : 'Enable (not available)',
      toggleDisabled: !canEnable
    };
  };
  const getServiceFlags = (service: any) => {
    const stateUpper = String(service.state ?? '').toUpperCase();
    const isInvalid = stateUpper === 'INVALID';
    const isTransitional = stateUpper === 'ENABLING' || stateUpper === 'DISABLING';

    // Consider a service running if it's in one of these states and not invalid
    const isRunning = !isInvalid && ['ENABLED', 'RUNNING', 'ENABLING', 'DISABLING'].includes(stateUpper);
    const isEditEnabled = isInvalid || !isRunning;

    const canEnable = stateUpper === 'DISABLED' && !isInvalid && !isTransitional;
    const canDisable = stateUpper === 'ENABLED' && !isTransitional;

    const { ToggleIcon, toggleIconColor, toggleTooltip, toggleDisabled } = deriveToggleInfo(stateUpper, canEnable, canDisable);

    return { stateUpper, isInvalid, isRunning, isEditEnabled, isTransitional, canEnable, canDisable, ToggleIcon, toggleIconColor, toggleTooltip, toggleDisabled };
  };
  const createEditHandler = (serviceId: string, enabled: boolean, onConfigure: (id: string) => void) => (e: any) => {
    if (!enabled) { e?.preventDefault?.(); e?.stopPropagation?.(); return; }
    e?.preventDefault?.(); e?.stopPropagation?.(); onConfigure(serviceId);
  };

  const createToggleHandler = (serviceId: string, f: any, h: any) => (e: any) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    if (f.stateUpper === 'ENABLED') {
      if (!f.canDisable) return;
      h.handleStop(serviceId, e);
    } else {
      if (!f.canEnable) return;
      h.handleStart(serviceId, e);
    }
  };

  const noopPrevent = (e: any) => { e?.preventDefault?.(); e?.stopPropagation?.(); };

  const createComposerButtons = (service: any, flags: any, handlers: any) => {
    const { isEditEnabled, ToggleIcon, toggleIconColor, toggleTooltip, toggleDisabled } = flags;
    const { handleConfigure, handleStart, handleStop } = handlers;

    const buttons = [
      {
        id: `${service.id}-edit`,
        variant: 'icon-only',
        icon: React.createElement(Edit, { size: 16, style: { color: isEditEnabled ? '#6c757d' : '#9e9e9e' } }),
        tooltip: isEditEnabled ? 'Edit' : 'Edit (only available when service is disabled)',
        onClick: createEditHandler(service.id, isEditEnabled, handleConfigure),
        disabled: !isEditEnabled,
        disableRipple: true,
        sx: { opacity: isEditEnabled ? 1 : 0.5, cursor: isEditEnabled ? 'pointer' : 'not-allowed', minWidth: 22, width: 22, height: 22, padding: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center' }
      },
      {
        id: `${service.id}-toggle`,
        variant: 'icon-only',
        icon: React.createElement(ToggleIcon, { size: 16, style: { color: toggleIconColor } }),
        tooltip: toggleTooltip,
        onClick: createToggleHandler(service.id, flags, { handleStart, handleStop }),
        disabled: toggleDisabled,
        disableRipple: true,
        sx: { minWidth: 22, width: 22, height: 22, padding: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center' }
      },
      {
        id: `${service.id}-delete`,
        variant: 'icon-only',
        icon: React.createElement(TrashCan, { size: 16, style: { color: '#9e9e9e' } }),
        tooltip: 'Delete (disabled)',
        onClick: noopPrevent,
        disabled: true,
        disableRipple: true,
        sx: { opacity: 0.5, cursor: 'not-allowed', minWidth: 22, width: 22, height: 22, padding: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center' }
      },
      {
        id: `${service.id}-view`,
        variant: 'icon-only',
        icon: React.createElement(Document, { size: 16, style: { color: '#9e9e9e' } }),
        tooltip: 'View Documentation (disabled)',
        onClick: noopPrevent,
        disabled: true,
        disableRipple: true,
        sx: { opacity: 0.5, cursor: 'not-allowed', minWidth: 22, width: 22, height: 22, padding: '2px', display: 'flex', alignItems: 'center', justifyContent: 'center' }
      }
    ];

    // Ensure 8px gap between icons; no margin on last button
    buttons.forEach((b: any, idx: number) => {
      const isLast = idx === buttons.length - 1;
      b.sx = { ...(b.sx || {}), marginRight: isLast ? 0 : '8px' };
    });

    return buttons;
  };

  const actionRenderer = React.useCallback((params: any) => {
    const service = params.data;
    if (!service?.id) {
      console.warn('Action renderer: No service data provided');
      return React.createElement('div', { className: 'controller-service-actions' });
    }
    console.log('Action renderer: Rendering actions for service:', { id: service.id, name: service.name, state: service.state });
    // Derive flags and precomputed UI values
    const flags = getServiceFlags(service);

    // Stop propagation on container click to prevent AG Grid from handling it
    const handleContainerClick = (e: React.MouseEvent) => {
      e.stopPropagation();
    };
    // Build composer buttons using helper
    const composerButtons: any[] = createComposerButtons(service, flags, { handleConfigure, handleStart, handleStop });

    return React.createElement('div', {
      className: 'controller-service-actions',
      onClick: handleContainerClick,
      onMouseDown: handleContainerClick,
      style: { display: 'flex', alignItems: 'center' }
    }, React.createElement(ButtonComposer, { buttons: composerButtons, showDividers: false }));
  }, [handleStart, handleStop, handleConfigure]);

  // Custom components with action renderer
  const components = useMemo(() => ({
    actionRenderer: actionRenderer,
  }), [actionRenderer]);

  // Grid options with action renderer - add suppressRowClickSelection to prevent row clicks from interfering
  const gridOptions = useMemo(() => {
    const options = createControllerServicesGridOptions(actionRenderer);
    return {
      ...options,
      suppressRowClickSelection: true,
      suppressCellFocus: true,
      onCellClicked: (params: any) => {
        // Only handle cell clicks if it's not in the Actions column
        if (params.column?.getColId() !== 'actions' && params.column?.headerName !== 'Actions') {
          // Handle cell click if needed
        }
      },
    };
  }, [actionRenderer]);

  // Row styles
  const getRowStyle = (params: any) => {
    const service = params.data as ControllerService;
    const stateUpper = String(service.state ?? '').toUpperCase();
    if (stateUpper === 'INVALID') {
      return { className: 'controller-service-row controller-service-row--invalid' };
    }
    const isDisabled = stateUpper === 'DISABLED' || stateUpper === 'STOPPED';
    return {
      className: isDisabled ? 'controller-service-row controller-service-row--disabled' : 'controller-service-row controller-service-row--enabled'
    };
  };

  // Handle grid sorting
  const onSortChanged = () => {
    // Let AG Grid handle sorting internally
  };



  // Add error handling
  useEffect(() => {
    const handleError = (error: ErrorEvent) => {
      console.error('ControllerServices Error:', error);
    };

    window.addEventListener('error', handleError);
    return () => window.removeEventListener('error', handleError);
  }, []);

  // Show error if any (non-blocking for grid)
  // Show loading state
  if (isLoading && controllerServices.length === 0) {
    return (
      <Container maxWidth={false} disableGutters sx={CONTROLLER_SERVICES_STYLES.container}>
        <Box sx={CONTROLLER_SERVICES_STYLES.contentBox}>
          <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
            <React.Suspense fallback={<></>}>
              <CircularLoader
                variant="content"
                backgroundColor="transparent"
                activeColor="#0f62fe"
                speed={1}
                size={34}
              />
            </React.Suspense>
          </Box>
        </Box>
      </Container>
    );
  }

  return (
    <>
      <GridStyles />
      <Container
        maxWidth={false}
        disableGutters
        sx={CONTROLLER_SERVICES_STYLES.container}
        className="controller-services-wrapper"
      >
        <Box sx={CONTROLLER_SERVICES_STYLES.contentBox}>
        {/* Header Section with Title and Plus Button */}
        <ErrorBoundary fallback={<div>HeaderBar Error</div>}>
          <React.Suspense fallback={<div></div>}>
            <Box sx={{ 
              position: 'relative',
              display: 'flex',
              alignItems: 'center'
            }}>
              {onBack && (
                <Box sx={{
                  position: 'absolute',
                  left: 0,
                  zIndex: 6,
                  display: 'flex',
                  alignItems: 'center',
                  height: '40px',
                  backgroundColor: 'rgba(255, 255, 255, 1)',
                  paddingLeft: '12px',
                  paddingRight: '18px', // Extended to cover border area
                  boxSizing: 'border-box',
                  borderTop: '1px solid rgba(242, 242, 240, 1)',
                  borderBottom: '1px solid rgba(242, 242, 240, 1)',
                  borderLeft: '1px solid rgba(242, 242, 240, 1)',
                  borderRight: 'none',
                  width: '54px' // Fixed width to match padding calculation
                }}>
                    <ActionButton
                      onClick={onBack}
                      className="controller-services__back-button"
                      icon={<ArrowLeft size={16} />}
                      disableRipple={false}
                      sx={{
                        fontSize: '12px',
                        textTransform: 'none',
                        borderRadius: '4px',
                        color: '#5f6368',
                        minWidth: 0,
                        p: '3px 6px',
                        height: '27px',
                        backgroundColor: 'transparent',
                        '&:hover': { color: '#5f6368', backgroundColor: '#f2f2f0', borderColor: '#f2f2f0' },
                        '&:active': { backgroundColor: '#d9d8d7', borderColor: '#d9d8d7' }
                      }}
                      contentSx={{ gap: '3px' }}
                    />
                </Box>
              )}
              <Box sx={{ 
                flex: 1,
                paddingLeft: onBack ? '54px' : 0, // Add padding to account for back button (30px button + 6px margin + 12px left padding + 6px spacing)
                '& > div': onBack ? {
                  borderLeft: 'none !important',
                  marginLeft: '0px',
                  paddingLeft: '0px !important'
                } : {}
              }}>
                <HeaderBar 
                  title="Controller Services"
                  RightAction={
                        <ActionButton
                          onClick={handleOpenAddServiceDrawer}
                          className="controller-services__add-button"
                          text="Add"
                          icon={<Add size={11} style={{ color: '#FFFFFF' }} />}
                          textColor="#FFFFFF"
                          textSx={{ color: '#FFFFFF' }}
                          disableRipple={false}
                          sx={{ height: '22px', padding: '0 8px', minWidth: '64px', backgroundColor: 'rgba(0, 111, 230, 1)', borderRadius: '4px' , paddingLeft:'3px'}}
                          contentSx={{ gap: '4px', width: 'auto' }}
                        />
                  }
                />
              </Box>
            </Box>
          </React.Suspense>
        </ErrorBoundary>


        {/* Controller Services Grid */}
        <Box sx={CONTROLLER_SERVICES_STYLES.gridContainer}>
          <div className="controller-services__grid-wrapper" style={CONTROLLER_SERVICES_STYLES.gridWrapper}>
            <ErrorBoundary fallback={<div className="controller-services__error-boundary">AgGridShell Error Boundary Triggered</div>}>
              <React.Suspense fallback={<div></div>}>
                {/* Only render grid if we have data or not loading */}
                {(!isLoading || controllerServices.length > 0) && (
                  <AgGridShell
                  gridRef={gridRef}
                  rowData={controllerServices ?? []}
                  columnDefs={columnDefs}
                  defaultColDef={defaultColDef}
                  components={components}
                  onSortChanged={onSortChanged}
                  rowHeight={30}
                  headerHeight={34}
                  getRowStyle={getRowStyle}
                  gridOptions={gridOptions}
                  isDraggable={false}
                />
                )}
              </React.Suspense>
            </ErrorBoundary>
          </div>
        </Box>

        {/* Footer - overlaps main footer using fixed positioning */}
        <div className="controller-services__footer">
          <div className="controller-services__footer-content">
            <div className="controller-services__footer-count">
              Count: {controllerServices.length}
            </div>
            <React.Suspense fallback={
              <div className="controller-services__footer-updated">
                <Renew size={16} className="renew-icon" />
                <span>{currentTime}</span>
              </div>
            }>
              <CustomTooltip title="Last Refresh" placement="top" arrow={false} followCursor={false}>
                <div className="controller-services__footer-updated">
                  <Renew size={16} className="renew-icon" />
                  <span>{currentTime}</span>
                </div>
              </CustomTooltip>
            </React.Suspense>
          </div>
        </div>
      </Box>

      {/* Add Controller Service Drawer */}
      <AddControllerServiceBrowser
        open={isAddServiceDrawerOpen}
        onClose={handleCloseAddServiceDrawer}
        onSelectService={handleSelectService}
      />

      {/* Enable/Disable Controller Service Drawer */}
      <EnableDisableControllerServiceDrawer
        open={isEnableDisableDrawerOpen && selectedServiceForAction !== null}
        onClose={handleCloseEnableDisableDrawer}
        service={selectedServiceForAction ?? null}
        action={enableDisableAction}
        onConfirm={handleEnableDisableConfirm}
      />

      {/* Edit Controller Service Drawer */}
      <EditControllerServiceDrawer
        open={isEditDrawerOpen && selectedServiceForEdit !== null}
        onClose={handleCloseEditDrawer}
        service={selectedServiceForEdit ?? null}
        onConfirm={handleEditConfirm}
      />
      
      {/* Debug info in development */}
      {process.env.NODE_ENV === 'development' && (
        <div style={{ display: 'none' }}>
          Debug: isEnableDisableDrawerOpen={isEnableDisableDrawerOpen ? 'true' : 'false'}, 
          selectedService={selectedServiceForAction ? selectedServiceForAction.id : 'null'}, 
          action={enableDisableAction},
          servicesCount={controllerServices.length}
        </div>
      )}
    </Container>
    </>
  );
};

export default ControllerServices;