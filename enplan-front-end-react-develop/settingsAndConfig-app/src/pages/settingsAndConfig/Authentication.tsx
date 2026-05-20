import React, { useState, useMemo, useRef, useCallback, useEffect } from 'react';
import { Box } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import HeaderBar from 'commonApp/HeaderBar';
import ListToolbar from 'commonApp/ListToolbar';
import AgGridShell from 'commonApp/AgGridShell';
import Footer from 'commonApp/Footer';
import NoResultsFound from 'commonApp/NoResultsFound';
// Local grid overrides
import GridStyles from '../../components/grid/GridStyles';
// @ts-ignore - Module federation import
import { createHighlightedCellRenderer } from 'commonApp/cellRenderers';
import { createGridIcons, settingsAndConfigStyles } from '../../constants/settingsAndConfigConstants';
import ActionCell from './shared/ActionCell';
import { getBasePathFromPathname } from './setupHelpers';
import { fetchAuthenticationConfigurationsFromApi, AuthenticationConfigurationModel } from '../../services/authenticationConfigurationFetchService';
import { hasConfigSettingsPermission } from '../../utils/permissionUtils';

// Import utilities for standardized AG Grid implementation
import { createGridOptions, createDefaultColDef, createRowStyle } from '../../utils/gridUtils';
import createDescriptionCellRenderer from '../../components/grid/descriptionCellRenderer';

/**
 * Maps AuthenticationType from API to internal id used for navigation
 */
function mapAuthenticationTypeToId(authenticationType: string): string {
  const normalizedType = authenticationType.toLowerCase().trim();
  if (normalizedType.includes('single sign on') || normalizedType.includes('sso')) {
    return 'sso';
  }
  if (normalizedType.includes('multi factor') || normalizedType.includes('mfa') || normalizedType.includes('two factor')) {
    return 'mfa';
  }
  // Fallback: use lowercase of first word or return as-is
  return normalizedType.split(' ')[0] || normalizedType;
}

const Authentication: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  // State for authentication configurations from API
  const [authenticationConfigurations, setAuthenticationConfigurations] = useState<AuthenticationConfigurationModel[]>([]);
  
  // Fetch authentication configurations from API
  useEffect(() => {
    const fetchConfigurations = async () => {
      try {
        const configs = await fetchAuthenticationConfigurationsFromApi();
        setAuthenticationConfigurations(configs);
      } catch (error) {
        console.error('Error fetching authentication configurations:', error);
        setAuthenticationConfigurations([]);
      }
    };

    // Only fetch if we're on the authentication page (not on configure/view pages)
    const isOnAuthenticationPage = location.pathname.includes('/authentication') &&
      !location.pathname.includes('/configure') &&
      !location.pathname.includes('/view');

    if (isOnAuthenticationPage) {
      fetchConfigurations();
    }
  }, [location.pathname]);
  
  // Search state
  const [searchTerm, setSearchTerm] = useState('');
  const [isSearchActive, setIsSearchActive] = useState(false);

  const getBasePath = () => getBasePathFromPathname(location.pathname);

  // Handle configure/view click
  const handleConfigureOrView = useCallback((authTypeId: string) => {
    const basePath = getBasePath();
    if (authTypeId === 'sso') {
      navigate(`${basePath}/authentication/sso/configure`, {
        state: { returnPath: `${basePath}/authentication/sso/view` }
      });
      return;
    }

    if (authTypeId === 'mfa') {
      navigate(`${basePath}/authentication/mfa/configure`, {
        state: { returnPath: `${basePath}/authentication/mfa/view` }
      });
      return;
    }

    console.log('Configure/View for:', authTypeId);
  }, [navigate]);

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

  // Transform API data to format expected by the grid
  const transformedAuthenticationTypes = useMemo(() => {
    return authenticationConfigurations.map(config => ({
      id: mapAuthenticationTypeToId(config.AuthenticationType),
      type: config.AuthenticationType,
      description: config.Description ?? '',
      isConfigure: config.isConfigure,
      // Store original config for reference
      originalConfig: config
    }));
  }, [authenticationConfigurations]);

  // Filter authentication types based on search term - matching Entity Setup pattern
  const filteredAuthenticationTypes = useMemo(() => {
    // If search term is empty, return all types
    if (!searchTerm) {
      return [...transformedAuthenticationTypes];
    }
    
    // Convert search term to lowercase for case-insensitive matching
    const lowerSearchTerm = searchTerm.toLowerCase();
    
    // Filter with case-insensitive substring matching
    return transformedAuthenticationTypes.filter(authType => {
      if (!authType) {
        return false;
      }
      
      const type = (authType.type || '').toLowerCase();
      const description = (authType.description || '').toLowerCase();
      
      // Check if search term is found in either field
      return type.includes(lowerSearchTerm) || description.includes(lowerSearchTerm);
    });
  }, [searchTerm, transformedAuthenticationTypes]);


  // Create action renderer using shared ActionCell component
  const actionRenderer = useMemo(() => {
    return (params: any) => {
      const authTypeId = params.data?.id;
      const isConfigure = params.data?.isConfigure || false;
      const isViewMode = isConfigure;
      
      // Check CONFIG_SETTINGS permission
      const hasPermission = hasConfigSettingsPermission();
      const isDisabled = !isViewMode && !hasPermission;

      const handleActionClick = () => {
        if (isViewMode) {
          const basePath = getBasePath();
          if (authTypeId === 'sso') navigate(`${basePath}/authentication/sso/view`, { replace: true });
          else if (authTypeId === 'mfa') navigate(`${basePath}/authentication/mfa/view`, { replace: true });
          return;
        }

        handleConfigureOrView(authTypeId);
      };

      return (
        <ActionCell
          isViewMode={isViewMode}
          buttonTitle={isViewMode ? 'View' : 'Configure'}
          onClick={handleActionClick}
          disabled={isDisabled}
        />
      );
    };
  }, [navigate, handleConfigureOrView, getBasePath]);

  // Standardized AG Grid configuration
  const defaultColDef = useMemo(() => createDefaultColDef(), []);
  const components = useMemo(() => ({
    actionRenderer: actionRenderer,
  }), [actionRenderer]);
  
  const gridIcons = useMemo(() => createGridIcons(), []);
  const gridOptions = useMemo(() => createGridOptions(actionRenderer, gridIcons), [actionRenderer, gridIcons]);
  
  // Define custom row styles using standardized utility
  const getRowStyle = (params: any) => {
    return createRowStyle(params);
  };
  
  // Grid ready handler following standardized pattern
  const onGridReady = () => {
    // Grid is ready - no custom sorting needed
  };
  
  // Handle grid-based sorting following standardized pattern
  const onSortChanged = () => {
    // Let AG Grid handle sorting internally
  };

  // Custom cell renderer for description that shows full text with wrapping and highlighting
  const descriptionCellRenderer = useMemo(() => createDescriptionCellRenderer(searchTerm, { color: '#5F6368', fontSize: '12px' }), [searchTerm]);

  // Column definitions using standardized pattern
  const columnDefs = useMemo(() => [
    { 
      headerName: 'Authentication Type', 
      field: 'type', 
      flex: 0.8,
      filter: false,
      cellRenderer: createHighlightedCellRenderer(searchTerm, 50),
      cellStyle: { fontWeight: 400, fontSize: '12px', color: '#5F6368' } 
    },
    { 
      headerName: 'Description', 
      field: 'description', 
      flex: 3, 
      sortable: false,
      filter: false,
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
      cellClass: 'ag-cell-custom action-cell-no-border',
      cellStyle: { padding: 0, paddingLeft: 0, paddingRight: 0 },
      cellRenderer: 'actionRenderer'
    }
  ], [searchTerm, descriptionCellRenderer]);

  // Determine if we should show "No Results Found"
  const shouldShowNoResults = filteredAuthenticationTypes.length === 0;
  const shouldShowGrid = filteredAuthenticationTypes.length > 0;

  // Total count for footer (based on filtered results)
  const total = filteredAuthenticationTypes.length;
  // Helper function to render grid content using standardized pattern
  const renderGridContent = (): React.ReactNode => {
    if (shouldShowGrid) {
      return (
        <div style={{
          ...settingsAndConfigStyles.gridWrapper,
          height: '100%',
          overflow: 'hidden',
          flex: '1 1 auto',
          minHeight: 0
        }}>
          <AgGridShell
            key="authentication-grid"
            gridRef={gridRef}
            rowData={filteredAuthenticationTypes}
            columnDefs={columnDefs}
            defaultColDef={defaultColDef}
            components={components}
            onSortChanged={onSortChanged}
            onGridReady={onGridReady}
            rowHeight={30}
            headerHeight={34}
            getRowStyle={getRowStyle}
            gridOptions={{
              ...gridOptions,
              suppressSizeToFit: false,
              domLayout: 'normal',
            }}
            isDraggable={false}
          />
        </div>
      );
    }
    if (shouldShowNoResults) {
      return (
        <NoResultsFound
          message="No Results Found"
          height="300px"
        />
      );
    }
    return null;
  };

  return (
    <Box sx={{
      width: '100%', 
      height: '100%', 
      backgroundColor: '#FAFAF9', 
      display: 'flex', 
      flexDirection: 'column'
    }}>
      <GridStyles />
      
      <HeaderBar
        title="Authentication Setup"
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

      {/* Main Content Area using standardized grid structure */}
      <Box sx={{
        ...settingsAndConfigStyles.gridContainer,
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        flex: 1,
        minHeight: 0
      }}>
        {renderGridContent()}
      </Box>

      <Footer 
        count={total}
        label="Total"
      />
    </Box>
  );
};

export default Authentication;