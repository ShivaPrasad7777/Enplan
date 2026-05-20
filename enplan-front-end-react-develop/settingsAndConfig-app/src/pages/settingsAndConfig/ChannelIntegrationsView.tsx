import React, { useEffect, useMemo } from 'react';
const NotificationAlert = React.lazy(() => import('commonApp/NotificationAlert'));
import { Box, Typography } from '@mui/material';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import IntegrationsViewShell from '../../components/settingsAndConfig/IntegrationsViewShell';
import StackGroupIcon from '../../components/settingsAndConfig/StackGroupIcon';
import { SmtpProviderCard } from '../../components/settingsAndConfig/ProviderCard';
import { fetchChannelProviders, updateProviderEnable } from '../../store/Reducers/channelProviderSlice';
import { fetchNotificationTypes } from '../../store/Reducers/notificationTypeSlice';
import useValidationNotification from '../../hooks/useValidationNotification';
import type { RootState } from '../../store/configureStore';
import { getBasePathFromPathname } from './setupHelpers';
import { hasConfigSettingsPermission } from '../../utils/permissionUtils';

const ChannelIntegrationsView: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ notificationTypeId: string }>();
  const dispatch = useDispatch();

  const notificationTypeId = params.notificationTypeId;

  const { providers, loading, initialFetchAttempted } = useSelector((state: RootState) => state.channelProvider);
  const { types: notificationTypes } = useSelector((state: RootState) => state.notificationType);

  const notificationType = useMemo(() => {
    return (notificationTypes ?? []).find(nt => String(nt.id) === String(notificationTypeId));
  }, [notificationTypes, notificationTypeId]);

  useEffect(() => {
    if (!initialFetchAttempted && !loading) {
      // @ts-ignore
      dispatch(fetchChannelProviders());
    }
    if (!notificationTypes || notificationTypes.length === 0) {
      // @ts-ignore
      dispatch(fetchNotificationTypes());
    }
  }, [dispatch, initialFetchAttempted, loading, notificationTypes]);

  

  const handleClose = () => {
    const basePath = getBasePath();
    navigate(`${basePath}/notification`, { replace: true });
  };

  const getBasePath = () => getBasePathFromPathname(location.pathname);

  const handleSetupChannel = () => {
    const basePath = getBasePath();
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const notificationTypeId = pathSegments[pathSegments.length - 2];
    if (notificationTypeId) {
      navigate(`${basePath}/notification/${notificationTypeId}/configure`, { replace: true, state: { returnPath: location.pathname } });
    } else {
      navigate(`${basePath}/notification`, { replace: true });
    }
  };

  const { validationNotification, showError, close } = useValidationNotification();

  const handleToggle = async (providerId: string, isEnabled: boolean) => {
    try {
      // Optimistic update
      dispatch(updateProviderEnable({ providerId, isEnabled }));

      // Call backend to persist toggle
      // @ts-ignore - import at top causes circular import warning if placed there; dynamic import avoids it
      const { toggleChannelProviderEnable } = await import('../../services/channelConfigSaveService');
      await toggleChannelProviderEnable(providerId, isEnabled);
    } catch (error: any) {
      dispatch(updateProviderEnable({ providerId, isEnabled: !isEnabled }));
      console.error('Failed to toggle provider:', error);
      showError(`Failed to toggle provider: ${error?.message || 'Unknown error'}`);
    }
  };

  const handleEdit = (providerId: string) => {
    const basePath = getBasePath();
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const notificationTypeId = pathSegments[pathSegments.length - 2];
    navigate(`${basePath}/notification/${notificationTypeId}/configure`, { 
      replace: true,
      state: { editMode: true, providerId: providerId, returnPath: location.pathname }
    });
  };
  
  // Check CONFIG_SETTINGS permission to show/hide Setup button
  const showSetup = hasConfigSettingsPermission();

  return (
    <>
    <IntegrationsViewShell
      title="Channel Integrations"
      setupText="Setup Channel"
      setupIcon={<StackGroupIcon size={18} color="#D0F0FF" />}
      onSetup={handleSetupChannel}
      onClose={handleClose}
      showSetup={showSetup}
    >
      {(() => {
        const providersList = providers ?? [];
        if (loading) return <Box sx={{ textAlign: 'center', py: { xs: 1.5, sm: 1.5 }, color: '#666' }} />;
        if (providersList.length === 0) {
          return (
            <Box sx={{ textAlign: 'center', py: { xs: 1.5, sm: 1.5 }, color: '#666' }}>
              <Typography variant="body2" sx={{ fontSize: { xs: '11px', sm: '12px' } }}>
                No providers found
              </Typography>
            </Box>
          );
        }
        return providersList.map((provider) => (
          <React.Suspense key={provider.id}>
            <SmtpProviderCard
              provider={{
                id: provider.id,
                provider: provider.provider,
                description: notificationType?.description,
                is_active: provider.is_active,
                is_enable: provider.is_enable,
              }}
              onToggle={handleToggle}
              onEdit={handleEdit}
            />
          </React.Suspense>
        ));
      })()}
    </IntegrationsViewShell>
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
    </>
  );
};

export default ChannelIntegrationsView;
