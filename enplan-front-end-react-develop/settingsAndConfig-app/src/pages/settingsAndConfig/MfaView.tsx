import React, { useEffect, Suspense } from 'react';
import { Box, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import HeaderBar from 'commonApp/HeaderBar';
// ListToolbar and CustomTooltip provided by HeaderActions
import HeaderActions from './shared/HeaderActions';
import useBasePath from './shared/useBasePath';
import { MethodCard } from '../../components/settingsAndConfig/ProviderCard';
import { fetchAuthenticationMethodMasters, updateMethodEnable } from '../../store/Reducers/authenticationMethodMasterSlice';
import type { RootState } from '../../store/configureStore';
import { toggleAuthenticationMethodEnable } from '../../services/authenticationMethodMasterSaveService';
import useValidationNotification from '../../hooks/useValidationNotification';
import { hasConfigSettingsPermission } from '../../utils/permissionUtils';

// Vertical divider moved to shared HeaderActions

// Module federation components
const NotificationAlert = React.lazy(() => import('commonApp/NotificationAlert'));

const MfaView: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  // Get methods from Redux store
  const { methods, loading, initialFetchAttempted } = useSelector((state: RootState) => state.authenticationMethodMaster);
  
  // Fetch methods on mount if not already fetched
  useEffect(() => {
    if (!initialFetchAttempted && !loading) {
      // @ts-ignore
      dispatch(fetchAuthenticationMethodMasters());
    }
  }, [dispatch, initialFetchAttempted, loading]);
  
  // Filter methods to show only those with is_active = true
  const activeMethods = methods.filter(method => method.is_active === true);

  const basePath = useBasePath();
  const { validationNotification, showError, close } = useValidationNotification();

  const handleClose = () => {
    navigate(`${basePath}/authentication`, { replace: true });
  };

  const handleSetupMfa = () => {
    navigate(`${basePath}/authentication/mfa/configure`, { 
      replace: true,
      state: { returnPath: `${basePath}/authentication/mfa/view` }
    });
  };

  const handleToggle = async (methodId: string, isEnabled: boolean) => {
    try {
      // Optimistically update the Redux state
      dispatch(updateMethodEnable({ methodId, isEnabled }));
      
      // Call API to update the database
      await toggleAuthenticationMethodEnable(methodId, isEnabled);
      
      console.log('Toggle method successful:', methodId, 'to', isEnabled);
    } catch (error: any) {
      // Revert the optimistic update on error
      dispatch(updateMethodEnable({ methodId, isEnabled: !isEnabled }));
      
      console.error('Failed to toggle method:', error);
      // Show inline notification instead of blocking alert
      showError(`Failed to toggle method: ${error.message || 'Unknown error'}`);
    }
  };

  const handleEdit = (methodId: string) => {
    // Navigate to MFA configuration page with edit mode
    console.log('Edit method:', methodId);
    
    // Find the method to get method_name
    const method = activeMethods.find(m => m.id === methodId);
    const methodName = method?.method_name ?? methodId;
    navigate(`${basePath}/authentication/mfa/configure`, { 
      replace: true,
      state: { 
        editMode: true, 
        methodId: methodName, // Pass method_name instead of database ID
        returnPath: `${basePath}/authentication/mfa/view`
      }
    });
  };

  // HeaderActions provides setup button styles and toolbar

  const renderMethodsContent = () => {
    if (loading) {
      return (
        <Box
          sx={{
            textAlign: 'center',
            py: { xs: 1.5, sm: 1.5 },
            color: '#666',
          }}
        >
          <Typography variant="body2" sx={{ fontSize: { xs: '11px', sm: '12px' } }}>
            Loading methods...
          </Typography>
        </Box>
      );
    }

    if (activeMethods.length === 0) {
      return (
        <Box
          sx={{
            textAlign: 'center',
            py: { xs: 1.5, sm: 1.5 },
            color: '#666',
          }}
        >
          <Typography variant="body2" sx={{ fontSize: { xs: '11px', sm: '12px' } }}>
            No active methods found
          </Typography>
        </Box>
      );
    }

    return activeMethods.map((method) => (
      <Suspense key={method.id}>
        <MethodCard
          method={method}
          onToggle={handleToggle}
          onEdit={handleEdit}
        />
      </Suspense>
    ));
  };
  
  // Check CONFIG_SETTINGS permission to show/hide Setup button
  const showSetup = hasConfigSettingsPermission();

  return (
    <Box sx={{ width: '100%', height: '100%', backgroundColor: '#FAFAF9', display: 'flex', flexDirection: 'column' }}>
      <HeaderBar
        title="Multi-Factor Authentication"
        RightAction={<HeaderActions onSetup={handleSetupMfa} setupIcon={(
          <Box
            component="svg"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 -960 960 960"
            sx={{
              width: 18,
              height: 18,
              display: 'block',
              fill: '#D0F0FF',
            }}
          >
            <path d="M480-80q-139-35-229.5-159.5T160-516v-244l320-120 320 120v244q0 152-90.5 276.5T480-80Zm0-84q104-33 172-132t68-220v-189l-240-90-240 90v189q0 121 68 220t172 132Zm0-316Zm-80 160h160q17 0 28.5-11.5T600-360v-120q0-17-11.5-28.5T560-520v-40q0-33-23.5-56.5T480-640q-33 0-56.5 23.5T400-560v40q-17 0-28.5 11.5T360-480v120q0 17 11.5 28.5T400-320Zm40-200v-40q0-17 11.5-28.5T480-600q17 0 28.5 11.5T520-560v40h-80Z"/>
          </Box>
        )} setupText="Setup 2FA" onClose={handleClose} showSetup={showSetup} />}
      />

      <Box sx={{ 
        flex: 1, 
        minHeight: 0, 
        overflow: 'hidden', 
        display: 'flex', 
        flexDirection: 'column', 
        width: '100%',
        p: '14px',
        backgroundColor: '#FAFAF9',
      }}>
        {/* Container matching Modules tab styling */}
        <Box sx={{ 
          p: 0,
          maxWidth: '100%',
          overflow: 'hidden',
        }}>
          {/* Methods List Container - matching Modules tab container */}
          <Box 
            className="methods-scroll-container"
            sx={{ 
              mb: { xs: 2, sm: 1.5 },
              maxHeight: { xs: '60vh', sm: '70vh' },
              overflowY: 'auto',
              overflowX: 'hidden', // Hide horizontal scrollbar in container
              border: '1px solid #e0e0e0',
              borderRadius: 2,
              backgroundColor: '#fff',
              p: { xs: 1, sm: 1.5 },
              width: '100%',
              marginLeft: 0,
              marginRight: 0,
              // Ensure content fits properly
              boxSizing: 'border-box',
            }}
          >
            {renderMethodsContent()}
          </Box>
        </Box>
      </Box>
      <React.Suspense fallback={null}>
          <NotificationAlert
            open={validationNotification.open}
            variant={validationNotification.variant}
            title={validationNotification.variant === 'success' ? 'Success' : 'Error'}
            message={validationNotification.message}
            onClose={() => close()}
            autoHideDuration={3000}
          />
      </React.Suspense>
    </Box>
  );
};

export default MfaView;



