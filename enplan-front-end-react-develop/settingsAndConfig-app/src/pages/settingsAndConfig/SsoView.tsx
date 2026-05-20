import React, { useEffect, Suspense } from 'react';
const NotificationAlert = React.lazy(() => import('commonApp/NotificationAlert'));
import { Box, Typography } from '@mui/material';
import ProvidersContainer from 'commonApp/ProvidersContainer';
import { CloudServices } from '@carbon/icons-react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import HeaderBar from 'commonApp/HeaderBar';
// ListToolbar and CustomTooltip are provided by HeaderActions
import ProviderCard from '../../components/settingsAndConfig/ProviderCard';
import { fetchSsoProviders, updateProviderEnable } from '../../store/Reducers/ssoProviderSlice';
import type { RootState } from '../../store/configureStore';
import { toggleSsoProviderEnable } from '../../services/ssoProviderSaveService';
import HeaderActions from './shared/HeaderActions';
import useBasePath from './shared/useBasePath';
import useValidationNotification from '../../hooks/useValidationNotification';
import { hasConfigSettingsPermission } from '../../utils/permissionUtils';

// Vertical divider moved to shared HeaderActions

const SsoView: React.FC = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  
  // Get providers from Redux store
  const { providers, loading, initialFetchAttempted } = useSelector((state: RootState) => state.ssoProvider);
  
  // Fetch providers on mount if not already fetched
  useEffect(() => {
    if (!initialFetchAttempted && !loading) {
      // @ts-ignore
      dispatch(fetchSsoProviders());
    }
  }, [dispatch, initialFetchAttempted, loading]);
  
  // Filter providers to show only those with is_active = true
  const activeProviders = providers.filter(provider => provider.is_active === true);

  const basePath = useBasePath();

  const handleClose = () => {
    navigate(`${basePath}/authentication`, { replace: true });
  };

  const handleSetupSso = () => {
    navigate(`${basePath}/authentication/sso/configure`, { 
      replace: true,
      state: { returnPath: `${basePath}/authentication/sso/view` }
    });
  };

  const { validationNotification, showError, close } = useValidationNotification();

  const handleToggle = async (providerId: string, isEnabled: boolean) => {
    try {
      // Optimistically update the Redux state
      dispatch(updateProviderEnable({ providerId, isEnabled }));
      
      // Call API to update the database
      await toggleSsoProviderEnable(providerId, isEnabled);
      
      console.log('Toggle provider successful:', providerId, 'to', isEnabled);
    } catch (error: any) {
      // Revert the optimistic update on error
      dispatch(updateProviderEnable({ providerId, isEnabled: !isEnabled }));
      
      console.error('Failed to toggle provider:', error);
      showError(`Failed to toggle provider: ${error.message || 'Unknown error'}`);
    }
  };

  const handleEdit = (providerId: string) => {
    console.log('Edit provider:', providerId);
    // Pass provider ID via state to indicate edit mode
    navigate(`${basePath}/authentication/sso/configure`, { 
      replace: true,
      state: { 
        editMode: true, 
        providerId: providerId,
        returnPath: `${basePath}/authentication/sso/view`
      }
    });
  };

  // HeaderActions provides setup button styles and toolbar

  const renderProvidersContent = () => {
    if (loading) {
      return (
        <Box
          sx={{
            textAlign: 'center',
            py: { xs: 1.5, sm: 1.5 },
            color: '#666',
          }}
        />
      );
    }

    if (activeProviders.length === 0) {
      return (
        <Box
          sx={{
            textAlign: 'center',
            py: { xs: 1.5, sm: 1.5 },
            color: '#666',
          }}
        >
          <Typography variant="body2" sx={{ fontSize: { xs: '11px', sm: '12px' } }}>
            No active providers found
          </Typography>
        </Box>
      );
    }

    return activeProviders.map((provider) => (
      <Suspense key={provider.provider_id}>
        <ProviderCard provider={provider} onToggle={handleToggle} onEdit={handleEdit} />
      </Suspense>
    ));
  };
  
  // Check CONFIG_SETTINGS permission to show/hide Setup button
  const showSetup = hasConfigSettingsPermission();

  return (
    <Box sx={{ width: '100%', height: '100%', backgroundColor: '#FAFAF9', display: 'flex', flexDirection: 'column' }}>
      <HeaderBar
        title="Single Sign-On"
        RightAction={<HeaderActions onSetup={handleSetupSso} setupIcon={<CloudServices size={18} style={{ color: '#D0F0FF' }} />} setupText="Setup SSO" onClose={handleClose} showSetup={showSetup} />}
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
            <ProvidersContainer>
              {renderProvidersContent()}
            </ProvidersContainer>
        </Box>
      </Box>
      <React.Suspense fallback={null}>
        <NotificationAlert
          open={validationNotification.open}
          variant={validationNotification.variant}
          title={validationNotification.variant === 'success' ? 'Success' : 'Error'}
          message={validationNotification.message}
          onClose={close}
          autoHideDuration={3000}
        />
      </React.Suspense>
    </Box>
  );
};

export default SsoView;
