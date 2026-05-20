import React, { useEffect, Suspense, useMemo } from 'react';
const NotificationAlert = React.lazy(() => import('commonApp/NotificationAlert'));
import { Box, Typography } from '@mui/material';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import IntegrationsViewShell from '../../components/settingsAndConfig/IntegrationsViewShell';
import InboxCustomizeIcon from '../../components/settingsAndConfig/InboxCustomizeIcon';
import { SmtpProviderCard } from '../../components/settingsAndConfig/ProviderCard';
import { fetchSmtpProviders, updateProviderEnable } from '../../store/Reducers/smtpProviderSlice';
import { fetchNotificationTypes } from '../../store/Reducers/notificationTypeSlice';
import type { RootState } from '../../store/configureStore';
import { toggleSmtpProviderEnable } from '../../services/smtpProviderSaveService';
import { getBasePathFromPathname } from './setupHelpers';
import useValidationNotification from '../../hooks/useValidationNotification';
import { hasConfigSettingsPermission } from '../../utils/permissionUtils';

const EmailIntegrationsView: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ notificationTypeId: string }>();
  const dispatch = useDispatch();
  
  // Get notification type ID from route params
  const notificationTypeId = params.notificationTypeId;
  
  // Get providers from Redux store
  const { providers, loading, initialFetchAttempted } = useSelector((state: RootState) => state.smtpProvider);
  
  // Get notification types from Redux store
  const { types: notificationTypes } = useSelector((state: RootState) => state.notificationType);
  
  // Find the notification type by ID to get its description
  const notificationType = useMemo(() => {
    return (notificationTypes ?? []).find(nt => String(nt.id) === String(notificationTypeId));
  }, [notificationTypes, notificationTypeId]);
  
  // Fetch providers and notification types on mount if not already fetched
  useEffect(() => {
    if (!initialFetchAttempted && !loading) {
      // @ts-ignore
      dispatch(fetchSmtpProviders());
    }
    // Always fetch notification types if not already loaded
    if (!notificationTypes || notificationTypes.length === 0) {
      // @ts-ignore
      dispatch(fetchNotificationTypes());
    }
  }, [dispatch, initialFetchAttempted, loading, notificationTypes]);
  
  // Map providers to include notification type description
  // Do NOT filter out providers based on `is_active` here — we want to
  // show providers even when `is_active` is false so their cards render
  // with the toggle switched off.
  const activeProvidersWithDescriptions = useMemo(() => {
    const description = notificationType?.description;

    return (providers ?? []).map(provider => ({
      ...provider,
      description: description ?? undefined,
    }));
  }, [providers, notificationType]);

  

  const handleClose = () => {
    const basePath = getBasePath();
    navigate(`${basePath}/notification`, { replace: true });
  };

  const handleSetupSmtp = () => {
    const basePath = getBasePath();
    // Get notification type ID from URL or use default
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const notificationTypeId = pathSegments[pathSegments.length - 2]; // notification/:id/view
    if (notificationTypeId) {
      navigate(`${basePath}/notification/${notificationTypeId}/configure`, { replace: true, state: { returnPath: location.pathname } });
    } else {
      // Fallback - navigate to notification list
      navigate(`${basePath}/notification`, { replace: true });
    }
  };

  const getBasePath = () => getBasePathFromPathname(location.pathname);

  const { validationNotification, showError, close } = useValidationNotification();

  const handleToggle = async (providerId: string, isEnabled: boolean) => {
    try {
      // Optimistic update: set provider.is_enable to new value
      dispatch(updateProviderEnable({ providerId, isEnabled } as { providerId: number | string; isEnabled: boolean }));

      // Call API to update the database (smtp toggle updates is_active in backend)
      await toggleSmtpProviderEnable(providerId, isEnabled);

      // Success: do nothing (UI already updated optimistically)
    } catch (error: any) {
      console.error('Failed to toggle provider:', error);
      // Revert optimistic update
      dispatch(updateProviderEnable({ providerId, isEnabled: !isEnabled } as { providerId: number | string; isEnabled: boolean }));
      showError(`Failed to toggle provider: ${error?.message || 'Unknown error'}`);
    }
  };

  const handleEdit = (providerId: string) => {
    console.log('Edit provider:', providerId);
    const basePath = getBasePath();
    // Get notification type ID from URL
    const pathSegments = location.pathname.split('/').filter(Boolean);
    const notificationTypeId = pathSegments[pathSegments.length - 2]; // notification/:id/view
    // Pass provider ID via state to indicate edit mode
    navigate(`${basePath}/notification/${notificationTypeId}/configure`, { 
      replace: true,
      state: { editMode: true, providerId: providerId, returnPath: location.pathname }
    });
  };

  // Note: Visual styles are provided by IntegrationsViewShell
  
  // Check CONFIG_SETTINGS permission to show/hide Setup button
  const showSetup = hasConfigSettingsPermission();

  return (
    <>
    <IntegrationsViewShell
      title="Email Integrations"
      setupText="Setup SMTP"
      setupIcon={<InboxCustomizeIcon size={18} />}
      onSetup={handleSetupSmtp}
      onClose={handleClose}
      showSetup={showSetup}
    >
      {(() => {
        const providersContent = activeProvidersWithDescriptions.length === 0
          ? (
            <Box sx={{ textAlign: 'center', py: { xs: 1.5, sm: 1.5 }, color: '#666' }}>
              <Typography variant="body2" sx={{ fontSize: { xs: '11px', sm: '12px' } }}>
                No providers found
              </Typography>
            </Box>
          )
          : (
            (activeProvidersWithDescriptions ?? []).map((provider) => (
              <React.Suspense key={provider.id}>
                <SmtpProviderCard
                  provider={{
                    id: provider.id,
                    provider: provider.provider,
                    description: provider.description,
                    is_active: provider.is_active,
                    is_enable: provider.is_enable,
                  }}
                  onToggle={handleToggle}
                  onEdit={handleEdit}
                />
              </React.Suspense>
            ))
          );

        return loading ? (
          <Box sx={{ textAlign: 'center', py: { xs: 1.5, sm: 1.5 }, color: '#666' }} />
        ) : providersContent;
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

export default EmailIntegrationsView;


