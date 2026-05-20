import React, { useEffect, useRef } from 'react';
import { Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { Box, Container } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import WelcomePage from './WelcomePage';
import Authentication from './Authentication';
import Notification from './Notification';
import Settings from './Settings';
import SsoConfiguration from './SsoConfiguration';
import MfaConfiguration from './MfaConfiguration';
import SsoView from './SsoView';
import MfaView from './MfaView';
import NotificationViewRouter from './NotificationViewRouter';
import ChannelIntegrationsView from './ChannelIntegrationsView';
import NotificationConfigureRouter from './NotificationConfigureRouter';
import TabPanel from '../../components/TabPanel';
import { settingsAndConfigStyles, settingsTabs } from '../../constants/settingsAndConfigConstants';
import { createTabStyles } from '../../utils/tabUtils';
import { getBasePathFromPathname } from './setupHelpers';
import { fetchSsoProviders } from '../../store/Reducers/ssoProviderSlice';
import { fetchAuthenticationMethodMasters } from '../../store/Reducers/authenticationMethodMasterSlice';
import type { RootState } from '../../store/configureStore';

// Helper function to determine active tab from URL pathname
const getActiveTabFromPath = (pathname: string): number => {
  // Check for specific tab paths - order matters, check most specific first
  // Split pathname to check individual segments to avoid false matches
  const pathSegments = pathname.split('/').filter(Boolean);
  
  // Find the index of 'settings-and-config' in the path (for Admin module)
  const settingsConfigIndex = pathSegments.findIndex(seg => seg === 'settings-and-config');
  
  // If we're in the settings-and-config section (Admin module), check the next segment
  if (settingsConfigIndex !== -1 && pathSegments.length > settingsConfigIndex + 1) {
    const tabSegment = pathSegments[settingsConfigIndex + 1];
    if (tabSegment === 'authentication') {
      return 0;
    }
    if (tabSegment === 'notification') {
      return 1;
    }
    if (tabSegment === 'settings') {
      return 2;
    }
  }
  
  // Check for direct tab names in path (for standalone microfrontend)
  // This handles paths like /authentication, /notification, /settings
  const lastSegment = pathSegments[pathSegments.length - 1];
  if (lastSegment === 'authentication') {
    return 0;
  }
  if (lastSegment === 'notification') {
    return 1;
  }
  if (lastSegment === 'settings') {
    return 2;
  }
  
  // Default to Authentication tab (for index route or when no tab specified)
  return 0;
};

// Component that wraps tab content with navigation bar
const TabbedLayout: React.FC<{ children: React.ReactNode; onTabClick: (index: number) => void }> = ({ 
  children, 
  onTabClick 
}) => {
  const location = useLocation();
  
  // Calculate active tab based on current location
  const activeTab = getActiveTabFromPath(location.pathname);

  return (
    <Container
      maxWidth={false}
      disableGutters
      sx={{
        ...settingsAndConfigStyles.container,
        position: 'relative'
      }}
    >
      <Box sx={settingsAndConfigStyles.contentBox}>
        {/* Custom Navigation Bar (Tabs) */}
        <Box sx={settingsAndConfigStyles.navigationBar}>
          <Box sx={settingsAndConfigStyles.navigationLeft}>
            <Box sx={settingsAndConfigStyles.tabContainer}>
              {settingsTabs.map(({ label, index, marginLeft }) => (
                <Box
                  key={index}
                  sx={createTabStyles(activeTab === index, marginLeft)}
                  onClick={() => onTabClick(index)}
                >
                  {label}
                </Box>
              ))}
            </Box>
          </Box>
        </Box>

        {/* Main Content Area */}
        <Box sx={settingsAndConfigStyles.tabContent}>
          {children}
        </Box>
      </Box>
    </Container>
  );
};

// Component to handle redirects with absolute paths
const RedirectToAuthentication: React.FC = () => {
  const location = useLocation();
  
  const getRedirectPath = (): string => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const isAdminApp = pathSegments.includes('admin') && pathSegments.includes('settings-and-config');
    
    if (isAdminApp) {
      return '/admin/settings-and-config/authentication';
    } else if (pathSegments.includes('settings-and-config')) {
      return '/settings-and-config/authentication';
    } else {
      return '/authentication';
    }
  };
  
  return <Navigate to={getRedirectPath()} replace />;
};

const SettingsAndConfig: React.FC = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const { hasActiveProvider, loading: ssoProviderLoading, initialFetchAttempted: ssoProviderInitialFetchAttempted } = useSelector((state: RootState) => state.ssoProvider);
  const { hasActiveMethod, loading: authMethodLoading, initialFetchAttempted: authMethodInitialFetchAttempted } = useSelector((state: RootState) => state.authenticationMethodMaster);
  
  // Track if we've already navigated to prevent multiple navigations
  const hasNavigatedRef = useRef(false);
  
  const isIndexRoute = location.pathname === '/settings-and-config' || 
                       location.pathname === '/settings-and-config/' || 
                       location.pathname === '/' ||
                       location.pathname === '/admin/settings-and-config' || 
                       location.pathname === '/admin/settings-and-config/';

  // Set document title only when running standalone (not in admin app)
  useEffect(() => {
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const isAdminApp = pathSegments.includes('admin') && pathSegments.includes('settings-and-config');
    
    // Only set title when running standalone, not when embedded in admin app
    if (!isAdminApp) {
      document.title = 'Settings';
    }
    // When in admin app, don't change the title - let admin app manage it
  }, [location.pathname]);

  // Fetch authentication_method_master and sso_provider when component mounts
  useEffect(() => {
    if (!ssoProviderInitialFetchAttempted && !ssoProviderLoading) {
      // @ts-ignore
      dispatch(fetchSsoProviders());
    }
    if (!authMethodInitialFetchAttempted && !authMethodLoading) {
      // @ts-ignore
      dispatch(fetchAuthenticationMethodMasters());
    }
  }, [dispatch, ssoProviderInitialFetchAttempted, ssoProviderLoading, authMethodInitialFetchAttempted, authMethodLoading]);

  const getBasePath = () => getBasePathFromPathname(location.pathname);

  // Navigation logic: Navigate based on is_active in authentication_method_master and sso_provider
  useEffect(() => {
    // Only navigate on index route and if we haven't navigated yet
    if (!isIndexRoute || hasNavigatedRef.current) {
      return;
    }

    // Wait for both fetches to complete
    const bothFetchesComplete = ssoProviderInitialFetchAttempted && authMethodInitialFetchAttempted;
    const notLoading = !ssoProviderLoading && !authMethodLoading;

    if (bothFetchesComplete && notLoading) {
      // Check if either table has is_active = true
      const hasAnyActive = hasActiveProvider || hasActiveMethod;
      
      if (!hasAnyActive) {
        // Both tables have is_active = false → navigate to welcome page
        hasNavigatedRef.current = true;
        const basePath = getBasePath();
        navigate(`${basePath}/welcome`, { replace: true });
      } else {
        // At least one table has is_active = true → navigate to authentication tab
        hasNavigatedRef.current = true;
        const basePath = getBasePath();
        navigate(`${basePath}/authentication`, { replace: true });
      }
    }
  }, [
    isIndexRoute,
    ssoProviderInitialFetchAttempted,
    authMethodInitialFetchAttempted,
    ssoProviderLoading,
    authMethodLoading,
    hasActiveProvider,
    hasActiveMethod,
    navigate,
    location.pathname
  ]);

  // Reset navigation flag when route changes (not index route)
  useEffect(() => {
    if (!isIndexRoute) {
      hasNavigatedRef.current = false;
    }
  }, [isIndexRoute]);

  // Handle tab click - navigate to appropriate URL using absolute paths
  const handleTabClick = (index: number) => {
    if (!navigate) {
      console.warn('Navigate function is not available yet');
      return;
    }

    try {
      const basePath = getBasePath();
      let targetPath: string;
      
      if (index === 0) {
        targetPath = basePath ? `${basePath}/authentication` : '/authentication';
      } else if (index === 1) {
        targetPath = basePath ? `${basePath}/notification` : '/notification';
      } else if (index === 2) {
        targetPath = basePath ? `${basePath}/settings` : '/settings';
      } else {
        return;
      }
      
      navigate(targetPath, { replace: true });
    } catch (error) {
      console.error('Navigation error:', error);
    }
  };

  // Removed unused isAdminApp variable

  // Check if we should show welcome page directly (before rendering routes to prevent flash)
  // This happens when: on index route, both fetches complete, and both tables have is_active = false
  const shouldShowWelcomeDirectly = isIndexRoute && 
    ssoProviderInitialFetchAttempted && 
    authMethodInitialFetchAttempted && 
    !ssoProviderLoading && 
    !authMethodLoading && 
    !hasActiveProvider && 
    !hasActiveMethod;

  // If we should show welcome page directly, render it immediately (prevents flash of tabs)
  // Navigation is handled in useEffect above
  if (shouldShowWelcomeDirectly) {
    return <WelcomePage />;
  }

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Routes>
        {/* Index route - redirect to authentication */}
        <Route 
          index 
          element={<RedirectToAuthentication />}
        />
        <Route path="welcome" element={<WelcomePage />} />
        
        {/* SSO Configuration route */}
        <Route path="authentication/sso/configure" element={<SsoConfiguration />} />
        {/* SSO View route */}
        <Route path="authentication/sso/view" element={<SsoView />} />
        {/* MFA Configuration route */}
        <Route path="authentication/mfa/configure" element={<MfaConfiguration />} />
        {/* MFA View route */}
        <Route path="authentication/mfa/view" element={<MfaView />} />
        {/* Notification Configure route - delegates to appropriate setup page */}
        <Route 
          path="notification/:notificationTypeId/configure" 
          element={
            <TabbedLayout onTabClick={handleTabClick}>
              <TabPanel value={1} index={1}>
                <React.Suspense fallback={<div></div>}>
                  <NotificationConfigureRouter />
                </React.Suspense>
              </TabPanel>
            </TabbedLayout>
          } 
        />
        {/* Mobile configure handled by generic configure route (NotificationConfigureRouter) */}
        {/* Email Integrations View route */}
        <Route 
          path="notification/:notificationTypeId/view" 
          element={
            <TabbedLayout onTabClick={handleTabClick}>
              <TabPanel value={1} index={1}>
                <NotificationViewRouter />
              </TabPanel>
            </TabbedLayout>
          } 
        />
        {/* Channel Integrations View route */}
        <Route 
          path="notification/:notificationTypeId/channel/view"
          element={
            <TabbedLayout onTabClick={handleTabClick}>
              <TabPanel value={1} index={1}>
                <ChannelIntegrationsView />
              </TabPanel>
            </TabbedLayout>
          }
        />
        
        {/* Tab routes - each wrapped with TabbedLayout */}
        <Route 
          path="authentication" 
          element={
            <TabbedLayout onTabClick={handleTabClick}>
              <TabPanel value={0} index={0}>
                <Authentication />
              </TabPanel>
            </TabbedLayout>
          } 
        />
        <Route 
          path="notification" 
          element={
            <TabbedLayout onTabClick={handleTabClick}>
              <TabPanel value={1} index={1}>
                <Notification />
              </TabPanel>
            </TabbedLayout>
          } 
        />
        <Route 
          path="settings" 
          element={
            <TabbedLayout onTabClick={handleTabClick}>
              <TabPanel value={2} index={2}>
                <Settings />
              </TabPanel>
            </TabbedLayout>
          } 
        />
        
        {/* Catch-all route - redirect to authentication */}
        <Route path="*" element={<RedirectToAuthentication />} />
      </Routes>
    </Box>
  );
};

export default SettingsAndConfig;
