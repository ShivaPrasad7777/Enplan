import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { Box } from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, useLocation } from 'react-router-dom';
import HeaderBar from 'commonApp/HeaderBar';
import ListToolbar from 'commonApp/ListToolbar';
import AgGridShell from 'commonApp/AgGridShell';
import Footer from 'commonApp/Footer';
import NoResultsFound from 'commonApp/NoResultsFound';
// @ts-ignore - Module federation import
import { createHighlightedCellRenderer } from 'commonApp/cellRenderers';
// highlightSearchTerm not used here
import { createGridIcons, settingsAndConfigStyles } from '../../constants/settingsAndConfigConstants';
import ActionCell from './shared/ActionCell';
// Local grid overrides
import GridStyles from '../../components/grid/GridStyles';
import { getBasePathFromPathname } from './setupHelpers';
import createDescriptionCellRenderer from '../../components/grid/descriptionCellRenderer';
import type { RootState } from '../../store/configureStore';
import { fetchNotificationTypes } from '../../store/Reducers/notificationTypeSlice';
import { fetchChannelProviders } from '../../store/Reducers/channelProviderSlice';
import useValidationNotification from '../../hooks/useValidationNotification';
import { hasConfigSettingsPermission } from '../../utils/permissionUtils';
const NotificationAlert = React.lazy(() => import('commonApp/NotificationAlert'));

const Notification: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();
  
  // Get notification type state
  const { types, loading } = useSelector((state: RootState) => state.notificationType);
  
  // Notification hook for success messages
  const { validationNotification, showSuccess, close } = useValidationNotification();
  
  // Fetch notification types and channel providers on component mount
  useEffect(() => {
    dispatch(fetchNotificationTypes());
    // Also fetch channel providers so configure route can detect existing provider for edit mode
    dispatch(fetchChannelProviders());
  }, [dispatch]);
  
  // Check for success message from navigation state
  useEffect(() => {
    const state = location.state as { successMessage?: string; submitTimestamp?: number } | null;
    if (state?.successMessage && state?.submitTimestamp) {
      const currentTime = Date.now();
      // Calculate time elapsed since submit click
      const elapsedTime = currentTime - state.submitTimestamp;
      // Total desired duration is 3 seconds (3000ms)
      const remainingTime = Math.max(3000 - elapsedTime, 1000); // Minimum 1 second
      
      console.log('📍 Navigation completed at:', new Date(currentTime).toISOString());
      console.log('⏱️  Navigation took:', elapsedTime + 'ms', '(' + (elapsedTime/1000).toFixed(2) + 's)');
      console.log('⏰ Remaining time for success message:', remainingTime + 'ms', '(' + (remainingTime/1000).toFixed(2) + 's)');
      
      // Show success with calculated remaining time
      showSuccess(state.successMessage);
      console.log('✅ Success message shown');
      
      // Auto-hide after remaining time
      setTimeout(() => {
        console.log('🔚 Success message hidden after total duration of 3s from submit click');
        close();
      }, remainingTime);
      
      // Clear the state to prevent showing message on refresh
      navigate(location.pathname, { replace: true, state: null });
    }
  }, [location.state, showSuccess, close, navigate, location.pathname]);
  
  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);

  const getBasePath = () => getBasePathFromPathname(location.pathname);

  // Handle configure/view click
  const handleConfigureOrView = useCallback((notificationTypeId: string) => {
    const basePath = getBasePath();
    try {
      // Use optional chaining for all property accesses
      const channelProviders = window?.__INITIAL_REDUX_STATE__?.channelProvider?.providers ?? [];
      const foundChannel = channelProviders.find((p: any) => p?.provider?.toLowerCase()?.includes('slack') || p?.provider?.toLowerCase()?.includes('teams'));

      if (foundChannel?.id) {
        navigate(`${basePath}/notification/${notificationTypeId}/configure`, { state: { editMode: true, providerId: String(foundChannel.id), returnPath: location.pathname } });
        return;
      }

      const smsCreds = window?.__INITIAL_REDUX_STATE__?.smsGatewayCredentials?.credentials ?? [];
      const waCreds = window?.__INITIAL_REDUX_STATE__?.whatsappGatewayCredentials?.credentials ?? [];

      // Extracted nested ternary operation into independent statements for clarity
      let foundWa: any = null;
      if (Array.isArray(waCreds)) {
        foundWa = waCreds.find((c: any) => c?.id);
      }
      if (foundWa?.id) {
        navigate(`${basePath}/notification/${notificationTypeId}/configure`, { state: { editMode: true, providerType: 'WhatsApp', providerId: String(foundWa.id), returnPath: location.pathname } });
        return;
      }

      let foundSms: any = null;
      if (Array.isArray(smsCreds)) {
        foundSms = smsCreds.find((c: any) => c?.id);
      }
      if (foundSms?.id) {
        navigate(`${basePath}/notification/${notificationTypeId}/configure`, { state: { editMode: true, providerType: 'SMS', providerId: String(foundSms.id), returnPath: location.pathname } });
        return;
      }
    } catch (e) {
      // ignore and fallback to plain navigate
    }
    navigate(`${basePath}/notification/${notificationTypeId}/configure`, { state: { returnPath: location.pathname } });
  }, [navigate, getBasePath]);

  // Search handlers - matching the pattern from EntityList and UserList
  const handleSearchClick = () => {
    setIsSearchActive(true);
    // Don't clear search term when opening search - preserve existing search
  };

  const handleSearchChange = (value: string) => {
    // Set search term directly without trimming - preserve user input for better UX
    setSearchTerm(value || '');
  };

  const handleSearchClose = () => {
    setIsSearchActive(false);
    setSearchTerm('');
  };

  const handleSortToggle = () => {
    console.log('Sort clicked - handled by AG Grid');
  };


  const gridRef = useRef<any>(null);

  // Sort notification types by numeric id ascending, then filter by search term.
  const filteredNotificationTypes = useMemo(() => {
    // Defensive copy and numeric sort by id so frontend always shows 1,2,3,4 order
    const sorted = Array.isArray(types) ? [...types].sort((a: any, b: any) => (Number(a.id) || 0) - (Number(b.id) || 0)) : [];

    // If search term is empty, return sorted list
    if (!searchTerm) return sorted;

    const lowerSearchTerm = searchTerm.toLowerCase();

    return sorted.filter(notificationType => {
      if (!notificationType) return false;
      const type = (notificationType.notification_type ?? '').toLowerCase();
      const description = (notificationType.description ?? '').toLowerCase();
      return type.includes(lowerSearchTerm) || description.includes(lowerSearchTerm);
    });
  }, [searchTerm, types]);


  // Default column definition with sorting enabled - matches User Management implementation
  const defaultColDef = useMemo(() => ({ 
    suppressHeaderClickSorting: false,
    sortable: true,
    filter: false,
    resizable: true,
    headerClass: 'ag-header-cell-custom',
    unSortIcon: true,
    sortingOrder: ['asc', 'desc', null] as ('asc'|'desc'|null)[],
  }), []);

  // Handle grid-based sorting
  const onSortChanged = () => {
    // Let AG Grid handle sorting internally
  };

  // Grid options with blue sort icons matching User Management
  const gridIcons = useMemo(() => createGridIcons(), []);
  const gridOptions = useMemo(() => ({
    headerHeight: 34,
    defaultColDef: {
      sortable: true,
      filter: false,
      resizable: true,
      suppressHeaderClickSorting: false,
      suppressMovableColumns: false,
    },
    icons: gridIcons,
  }), [gridIcons]);

  // Custom cell renderer for description that shows full text with wrapping and highlighting
  const descriptionCellRenderer = useMemo(() => createDescriptionCellRenderer(searchTerm), [searchTerm]);

  // Column definitions with search highlighting - moved outside conditional JSX to fix hooks error
  const columnDefs = useMemo(() => {
    const actionCellRenderer = (params: any) => {
      const notificationTypeId = params.data?.id;
      const notificationType = params.data;
      const isViewMode = notificationType?.is_active === true;
      
      // Check CONFIG_SETTINGS permission
      const hasPermission = hasConfigSettingsPermission();
      const isDisabled = !isViewMode && !hasPermission;

      const onClick = () => {
        if (isViewMode) {
          const basePath = getBasePath();
          const typeName = (notificationType?.notification_type ?? '').toLowerCase();
          if (typeName.includes('channel')) {
            navigate(`${basePath}/notification/${notificationTypeId}/channel/view`);
          } else {
            navigate(`${basePath}/notification/${notificationTypeId}/view`);
          }
        } else {
          handleConfigureOrView(notificationTypeId);
        }
      };

      return (
        <ActionCell
          isViewMode={isViewMode}
          buttonTitle={isViewMode ? 'View' : 'Configure'}
          onClick={onClick}
          disabled={isDisabled}
        />
      );
    };

    return [
    { 
      headerName: 'Notification Type', 
      field: 'notification_type', 
      flex: 0.8,
      suppressHeaderClickSorting: false,
      sortable: true,
      filter: false,
      headerClass: 'ag-header-cell-custom',
      unSortIcon: true,
      sortingOrder: ['asc', 'desc', null] as ('asc'|'desc'|null)[],
      cellRenderer: createHighlightedCellRenderer(searchTerm, 50),
      cellStyle: { fontWeight: 400, fontSize: '10px', color: '#5B6061' } 
    },
    { 
      headerName: 'Description', 
      field: 'description', 
      flex: 3, 
      sortable: false,
      cellRenderer: descriptionCellRenderer,
      cellStyle: { 
        fontWeight: 400, 
        fontSize: '10px', 
        color: '#5B6061',
        whiteSpace: 'normal',
        wordWrap: 'break-word',
        lineHeight: '1.4'
      },
      autoHeight: true,
      wrapText: true
    },
      {
        headerName: 'Action', 
        field: 'action', 
        flex: 0.6,
        sortable: false,
        filter: false,
        cellStyle: { padding: 0, paddingLeft: 0, paddingRight: 0 },
        cellRenderer: actionCellRenderer
      }
    ];
  }, [searchTerm, handleConfigureOrView]); // Add searchTerm and handleConfigureOrView to dependency array

  // Determine if we should show "No Results Found"
  const shouldShowNoResults = filteredNotificationTypes.length === 0 && !loading;
  // Render grid when we have types available (covers cases where filtered list may be empty due to search)
  const shouldShowGrid = filteredNotificationTypes.length > 0 || (types && types.length > 0);

  // Total count for footer (based on filtered results)
  const total = filteredNotificationTypes.length;

  const Header = (
    <HeaderBar
      title="Notification Setup"
      RightAction={(
        <ListToolbar
          onSearchClick={handleSearchClick}
          onAddClick={undefined}
          onSortToggle={handleSortToggle}
          isSearchActive={isSearchActive}
          onSearchChange={handleSearchChange}
          searchValue={searchTerm}
          onSearchClose={handleSearchClose}
          showAdd={false}
          showFilter={true}
        />
      )}
    />
  );

  return (
    <Box sx={{ width: '100%', height: '100%', backgroundColor: '#FAFAF9', display: 'flex', flexDirection: 'column' }}>
      <GridStyles />
      {Header}

      <Box sx={{
        ...settingsAndConfigStyles.gridContainer,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0
      }}>
        {/* Extracted nested ternary for clarity */}
        {(() => {
          if (shouldShowGrid) {
            return (
              <div style={{
                ...settingsAndConfigStyles.gridWrapper,
                height: '100%',
                overflow: 'hidden',
                flex: '1 1 auto',
                minHeight: 0
              }}>
                {typeof window !== 'undefined' && console.log && (console.log('Notification grid rowData:', filteredNotificationTypes), null)}
                <AgGridShell
                  key="notification-grid"
                  gridRef={gridRef}
                  rowData={filteredNotificationTypes}
                  columnDefs={columnDefs}
                  defaultColDef={defaultColDef}
                  onSortChanged={onSortChanged}
                  gridOptions={gridOptions}
                  rowHeight={30}
                  headerHeight={34}
                  isDraggable={false}
                />
              </div>
            );
          } else if (shouldShowNoResults) {
            return (
              <NoResultsFound
                message="No Results Found"
                height="300px"
              />
            );
          }
          return null;
        })()}
      </Box>

      <Footer 
        count={total}
        label="Total"
      />
      
      {/* Success notification */}
      <React.Suspense fallback={null}>
        <NotificationAlert
          open={validationNotification.open}
          variant={validationNotification.variant === 'success' ? 'success' : 'error'}
          title={validationNotification.variant === 'success' ? 'Success Notification' : 'Error'}
          message={validationNotification.message}
          onClose={close}
        />
      </React.Suspense>
    </Box>
  );
};

export default Notification;
