import React, { Suspense, useState, useMemo, useCallback, useEffect } from 'react';
import { Box } from '@mui/material';
import { useNavigate, useLocation, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import type { RootState } from '../../store/configureStore';
// FieldWithHelpIcon removed; use ProviderSelect / CommonFormFields instead where appropriate
import ProviderSelect from '../../components/settingsAndConfig/ProviderSelect';

import { ssoConfigurationStyles } from '../../styles/ssoConfiguration.styles';
import { hasAllFields as helperHasAllFields, computeIsValidateEnabled, useFormState, createValidationResponseHandler, createDisabledSaveHandler } from './validationHelpers';
import SectionWithValidate from '../../components/settingsAndConfig/SectionWithValidate';
import DashedDivider from '../../components/settingsAndConfig/DashedDivider';
import { createNavigationHandlers, createInputChangeHandler, createValidationNotificationHandlers } from './formHelpers';
import ConfigFormShell from '../../components/settingsAndConfig/ConfigFormShell';
import { validateChannelConfiguration, ChannelValidationRequest } from '../../services/channelValidationService';
import { saveChannelConfig, ChannelConfigFormData } from '../../services/channelConfigSaveService';
import { saveNotificationType } from '../../services/notificationTypeSaveService';
import { fetchNotificationTypes } from '../../store/Reducers/notificationTypeSlice';
import { fetchChannelConfigsFromApi } from '../../services/channelConfigFetchService';
import { fetchChannelProviders } from '../../store/Reducers/channelProviderSlice';

// Module Federation imports
const FormSection = React.lazy(() => import('commonApp/FormSection'));
const TextField = React.lazy(() => import('commonApp/TextField'));
import CommonFormFields from '../../components/settingsAndConfig/CommonFormFields';

interface ChannelFormData {
  channelProvider: string;
  // Slack fields
  workspaceName?: string;
  webhookUrl: string;
  oauthToken?: string;
  channelId?: string;
  // Microsoft Teams fields
  channelName?: string;
  tenantId?: string;
  clientId?: string;
  clientSecret?: string;
}

interface ValidationErrors {
  channelProvider?: string;
  workspaceName?: string;
  channelName?: string;
  webhookUrl?: string;
  oauthToken?: string;
  channelId?: string;
  tenantId?: string;
  clientId?: string;
  clientSecret?: string;
}

const SetupChannelIntegration: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ notificationTypeId: string }>();
  const dispatch = useDispatch();
  
  // Get notification type ID from route params
  const notificationTypeId = params.notificationTypeId;
  
  // Get notification types from Redux
  const { types: notificationTypes } = useSelector((state: RootState) => state.notificationType);
  
  // Find the notification type by ID
  // If notificationTypeId is not a valid ID (e.g., "channel"), find by notification_type name instead
  const notificationType = useMemo(() => {
    if (!notificationTypeId) {
      return undefined;
    }
    
    // First try to find by ID
    let found = notificationTypes.find(
      (type) => String(type.id) === String(notificationTypeId)
    );
    
    // If not found and notificationTypeId looks like a name (not a number), try finding by notification_type
    if (!found && isNaN(Number(notificationTypeId))) {
      found = notificationTypes.find(
        (type) => type.notification_type.toLowerCase().includes(notificationTypeId.toLowerCase())
      );
    }
    
    // If still not found, try to find "Channel Integration" type
    if (!found) {
      found = notificationTypes.find(
        (type) => type.notification_type.toLowerCase().includes('channel')
      );
    }
    
    return found;
  }, [notificationTypes, notificationTypeId]);
  
  // Detect edit mode from location state
  const locationState = location.state as { editMode?: boolean; providerId?: string } | null;
  const isEditMode = locationState?.editMode === true;
  const editProviderId = locationState?.providerId;
  
  // Detect if running in admin app context
  const isInAdminApp = window.location.pathname.includes('/admin/settings-and-config');
  
  // Track original form data for edit mode comparison
  const [originalFormData, setOriginalFormData] = useState<ChannelFormData | null>(null);
  
  // Form state
  const [formData, setFormData] = useState<ChannelFormData>({
    channelProvider: '',
    workspaceName: '',
    webhookUrl: '',
    oauthToken: '',
    channelId: '',
    channelName: '',
    tenantId: '',
    clientId: '',
    clientSecret: '',
  });

  // Shared form state and utilities (from useFormState)
  const {
    validationErrors,
    setValidationErrors,
    isFormModified,
    setIsFormModified,
    isValidationSuccessful,
    setIsValidationSuccessful,
    loading,
    setLoading,
    confirmOpen,
    confirmMessage,
    openConfirm,
    handleConfirmYes,
    handleConfirmNo,
    validationNotification,
    showSuccess,
    showError,
    close,
    getBasePath,
  } = useFormState();

  // Fetch and populate form data when in edit mode
  useEffect(() => {
    const fetchEditData = async () => {
      if (!isEditMode || !editProviderId) {
        return;
      }

      try {
        // Fetch all channel configs
        const existingConfigs = await fetchChannelConfigsFromApi();
        console.log('Fetched existing channel configs for edit:', existingConfigs);
        
        // Find the config for this provider ID
        const existingConfig = existingConfigs.find(config => {
          return String(config.id) === String(editProviderId);
        });
        
        if (existingConfig) {
          const editFormData: ChannelFormData = {
            channelProvider: existingConfig.provider,
            workspaceName: existingConfig.workspace_name ?? '',
            webhookUrl: String(existingConfig.webhook_url ?? ''),
            oauthToken: existingConfig.oauth_token ?? '',
            channelId: existingConfig.channel_id ?? '',
            channelName: existingConfig.channel_name ?? '',
            tenantId: existingConfig.tenant_id ?? '',
            clientId: existingConfig.client_id ?? '',
            clientSecret: existingConfig.client_secret ?? '',
          };
          
          setFormData(editFormData);
          setOriginalFormData(editFormData);
          setIsFormModified(false);
          console.log('Loaded edit data:', { ...editFormData, oauthToken: '***', clientSecret: '***' });
        } else {
          console.warn('Channel config not found for provider ID:', editProviderId);
        }
      } catch (error) {
        console.error('Failed to fetch channel config for edit:', error);
      }
    };

    fetchEditData();
  }, [isEditMode, editProviderId]);

  const handleInputChange = createInputChangeHandler<ChannelFormData>({
    setFormData,
    originalFormData,
    setIsFormModified,
    setIsValidationSuccessful,
    validationErrors,
    setValidationErrors,
  });

  const { handleBack, handleCancel, handleReset } = createNavigationHandlers<ChannelFormData>({
    navigate,
    location,
    getBasePath,
    isFormModified,
    isEditMode,
    originalFormData,
    setFormData,
    setValidationErrors,
    setIsFormModified,
    setIsValidationSuccessful,
    openConfirm,
  });
  const isSubmitEnabled = useMemo(() => {
    if (!formData.channelProvider) {
      return false;
    }

    // Submit requires successful validation in all cases
    if (!isValidationSuccessful) {
      return false;
    }

    const provider = formData.channelProvider.toUpperCase();
    
    if (provider === 'SLACK') {
      const allFieldsFilled = !!(
        formData.workspaceName &&
        formData.webhookUrl &&
        formData.oauthToken &&
        formData.channelId
      );
      // In edit mode, also require form to be modified
      if (isEditMode) {
        return isFormModified && allFieldsFilled;
      }
      return allFieldsFilled;
    } else if (provider === 'MICROSOFT TEAMS' || provider === 'TEAMS') {
      const allFieldsFilled = !!(
        formData.channelName &&
        formData.webhookUrl &&
        formData.tenantId &&
        formData.clientId &&
        formData.clientSecret
      );
      // In edit mode, also require form to be modified
      if (isEditMode) {
        return isFormModified && allFieldsFilled;
      }
      return allFieldsFilled;
    }

    return false;
  }, [formData, isFormModified, isEditMode, isValidationSuccessful]);

  // Validate form
  const validateForm = (): boolean => {
    const errors: ValidationErrors = {};
    const requiredFields: { [key: string]: string } = {
      channelProvider: 'Channel Provider is required',
    };
    const provider = formData.channelProvider?.toUpperCase();
    if (provider === 'SLACK') {
      Object.assign(requiredFields, {
        workspaceName: 'Workspace Name is required',
        webhookUrl: 'Webhook URL is required',
        oauthToken: 'OAuth Token is required',
        channelId: 'Channel ID is required',
      });
    } else if (provider === 'MICROSOFT TEAMS' || provider === 'TEAMS') {
      Object.assign(requiredFields, {
        channelName: 'Channel Name is required',
        webhookUrl: 'Webhook URL is required',
        tenantId: 'Tenant ID is required',
        clientId: 'Client ID is required',
        clientSecret: 'Client Secret is required',
      });
    }
    Object.entries(requiredFields).forEach(([field, message]) => {
      const value = (formData as Record<string, any>)[field];
      if (!value || (typeof value === 'string' && !value.trim())) {
        (errors as Record<string, string>)[field] = message;
      }
    });
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const { handleValidationSuccess, handleValidationError, handleCloseValidationNotification } = createValidationNotificationHandlers({ showSuccess, showError, close, setIsValidationSuccessful });

  const isValidateEnabled = useMemo(() => {
    if (!formData.channelProvider) return false;

    const provider = formData.channelProvider.toUpperCase();
    if (provider === 'SLACK') {
      const allFieldsFilled = helperHasAllFields([formData.workspaceName, formData.webhookUrl, formData.oauthToken, formData.channelId]);
      return computeIsValidateEnabled(allFieldsFilled, isEditMode, isFormModified);
    }

    if (provider === 'MICROSOFT TEAMS' || provider === 'TEAMS') {
      const allFieldsFilled = helperHasAllFields([formData.channelName, formData.webhookUrl, formData.tenantId, formData.clientId, formData.clientSecret]);
      return computeIsValidateEnabled(allFieldsFilled, isEditMode, isFormModified);
    }

    return false;
  }, [formData, isEditMode, isFormModified]);

  

  // Handle validate button click
  const handleValidate = useCallback(async () => {
    if (!isValidateEnabled) {
      console.log('Validation disabled: Required fields not filled');
      return;
    }

    // Frontend validation first
    if (!validateForm()) {
      handleValidationError('Validation failed. Please check all required fields.');
      return;
    }

    console.log('Starting channel validation...', {
      provider: formData.channelProvider,
    });

    try {
      // Prepare request body based on provider
      const providerUpper = formData.channelProvider.toUpperCase();
      let request: ChannelValidationRequest;

      if (providerUpper === 'SLACK') {
        request = {
          provider: 'SLACK',
          webhookUrl: formData.webhookUrl,
          oauthToken: formData.oauthToken,
          channelId: formData.channelId,
          workspaceName: formData.workspaceName,
        };
      } else {
        // Microsoft Teams
        request = {
          provider: 'TEAMS',
          webhookUrl: formData.webhookUrl,
          tenantId: formData.tenantId,
          clientId: formData.clientId,
          clientSecret: formData.clientSecret,
          channelName: formData.channelName,
        };
      }

      console.log('Calling channel validation API with request:', { 
        ...request, 
        oauthToken: '***', 
        clientSecret: '***' 
      });

      // Call validation API using shared response handler
      const handleValidationResponse = createValidationResponseHandler(
        handleValidationSuccess,
        handleValidationError,
        'Notification channel is active. Test notification sent successfully.',
        'Notification channel validation failed. Please check all entered values and try again.',
        'Channel'
      );

      await handleValidationResponse(validateChannelConfiguration(request));
    } catch (error: any) {
      console.error('Channel validation API error:', error);
      const errorMessage = 'Notification channel validation failed. Please check all entered values and try again.';
      handleValidationError(errorMessage);
    }
  }, [formData, isValidateEnabled, handleValidationSuccess, handleValidationError]);

  // Handle save (disabled)
  const handleSave = createDisabledSaveHandler();

  // Handle submit
  const handleSubmit = useCallback(async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const saveData = prepareSaveData(formData);
      const operation = determineOperation(isEditMode, editProviderId);
      const configId = await getConfigId(operation, editProviderId, formData);

      if (operation === 'u' && configId) {
        saveData.id = configId;
      }

      await saveChannelConfig(saveData, operation);

      if (notificationTypeId && notificationType) {
        await updateNotificationType(notificationTypeId, notificationType);
      }

      dispatch(fetchChannelProviders());

      navigateToChannelIntegrationsView(notificationTypeId, notificationType);
    } catch (error: any) {
      handleSaveError(error);
    } finally {
      setLoading(false);
    }
  }, [formData, handleBack, notificationTypeId, notificationType, dispatch, isEditMode, editProviderId]);

  function prepareSaveData(formData: ChannelFormData) {
    const saveData: ChannelConfigFormData = {
      provider: formData.channelProvider,
      webhook_url: formData.webhookUrl,
      is_active: true,
    };

    const providerUpper = formData.channelProvider?.toUpperCase();
    if (providerUpper === 'SLACK') {
      Object.assign(saveData, {
        workspace_name: formData.workspaceName,
        oauth_token: formData.oauthToken,
        channel_id: formData.channelId,
      });
    } else if (providerUpper === 'MICROSOFT TEAMS' || providerUpper === 'TEAMS') {
      Object.assign(saveData, {
        channel_name: formData.channelName,
        tenant_id: formData.tenantId,
        client_id: formData.clientId,
        client_secret: formData.clientSecret,
      });
    }

    return saveData;
  }

  function determineOperation(): 'u' | 'n' {
    return isEditMode && editProviderId ? 'u' : 'n';
  }

  async function getConfigId(operation: 'u' | 'n'): Promise<number | undefined> {
    if (operation === 'u') {
      return editProviderId ? parseInt(editProviderId, 10) : undefined;
    }
    try {
      const existingConfigs = await fetchChannelConfigsFromApi();
      const existingConfig = existingConfigs.find(config =>
        config.provider.toLowerCase() === formData.channelProvider.toLowerCase()
      );

      if (existingConfig) {
        return parseInt(existingConfig.id, 10);
      }
    } catch (error) {
      console.error('Failed to check for existing provider, defaulting to create:', error);
    }
    return undefined;
  }

  async function updateNotificationType(notificationTypeId: string, notificationType: { notification_type: string }) {
    try {
      await saveNotificationType(
        {
          id: parseInt(notificationTypeId, 10),
          notification_type: notificationType.notification_type,
          is_active: true,
        },
        'u'
      );

      dispatch(fetchNotificationTypes());
    } catch (error) {
      console.error('Failed to update notification_type.is_active:', error);
    }
  }

  function navigateToChannelIntegrationsView(notificationTypeId: string | undefined, notificationType: { id?: string } | undefined) {
    const basePath = getBasePath();
    const idToUse = notificationType?.id ?? notificationTypeId;
    if (idToUse) {
      console.log('Navigating to Channel Integrations View with ID:', idToUse, 'from notificationType:', notificationType);
      navigate(`${basePath}/notification/${idToUse}/channel/view`, { replace: true });
    } else {
      console.warn('No notification type ID available for navigation, going back');
      handleBack();
    }
  }

  function handleSaveError(error: any) {
    console.error('Channel save error:', error);
    const errorMessage = error?.message ?? 'Failed to save channel configuration. Please try again.';
    showError(errorMessage);
  }

  // handleCloseValidationNotification from helper above

  // Channel Provider options
  const channelProviderOptions = ['Microsoft Teams', 'Slack'];

  // Determine which fields to show based on provider
  const isSlack = formData.channelProvider.toUpperCase() === 'SLACK';
  const isTeams = formData.channelProvider.toUpperCase() === 'MICROSOFT TEAMS' || formData.channelProvider.toUpperCase() === 'TEAMS';

 

  // Button styles - matching SSO exactly
  // Use shared helpers for layout and button styles
  // getFlexBetweenContainerStyles, getActionButtonStyles, getButtonContentStyles, getButtonTextStyles

  return (
    <ConfigFormShell
      title="Setup Channel Integrations"
      isInAdminApp={isInAdminApp}
      isFormModified={isFormModified}
      isSaveLoading={loading}
      isNextDisabled={loading || !isSubmitEnabled}
      onBack={handleBack}
      onReset={handleReset}
      onCancel={handleCancel}
      onSave={handleSave}
      onNext={handleSubmit}
      confirmOpen={confirmOpen}
      confirmMessage={confirmMessage}
      handleConfirmYes={handleConfirmYes}
      handleConfirmNo={handleConfirmNo}
      validationNotification={validationNotification}
      closeValidationNotification={handleCloseValidationNotification}
    >
      {/* Basic Configuration Section */}
      <SectionWithValidate title="Basic Configuration" isValidateEnabled={isValidateEnabled} onValidate={handleValidate}>
        <Box sx={ssoConfigurationStyles.formField}>
          <ProviderSelect
            label="Channel Provider"
            value={formData.channelProvider}
            onChange={(value: string) => handleInputChange('channelProvider', value)}
            options={channelProviderOptions}
            placeholder="Select Channel Provider"
            required={true}
            error={!!validationErrors.channelProvider}
            errorMessage={validationErrors.channelProvider}
            disabled={isEditMode}
            readOnly={isEditMode}
            tooltipText="Select the messaging platform for integration (e.g., Microsoft Teams, Slack)."
          />
        </Box>
        {isSlack && (
          <CommonFormFields TextFieldComponent={TextField} fields={[{ key: 'workspaceName', label: 'Workspace Name', value: formData.workspaceName ?? '', onChange: v => handleInputChange('workspaceName', v), placeholder: 'Enter Workspace Name', tooltip: 'Enter the workspace name for Slack integration.', required: true, error: !!validationErrors.workspaceName, errorMessage: validationErrors.workspaceName }]} />
        )}
        {isTeams && (
          <CommonFormFields TextFieldComponent={TextField} fields={[{ key: 'channelName', label: 'Channel Name', value: formData.channelName ?? '', onChange: v => handleInputChange('channelName', v), placeholder: 'Enter Channel Name', tooltip: 'Enter the channel name for Microsoft Teams integration.', required: true, error: !!validationErrors.channelName, errorMessage: validationErrors.channelName }]} />
        )}
      </SectionWithValidate>

            <DashedDivider />

            {/* Integration Endpoints Section */}
            <Suspense fallback={<div></div>}>
              <FormSection title="Integration Endpoints">
                <Box sx={ssoConfigurationStyles.formRow}>
                  <CommonFormFields TextFieldComponent={TextField} fields={[{ key: 'webhookUrl', label: 'Webhook URL', value: formData.webhookUrl, onChange: v => handleInputChange('webhookUrl', v), placeholder: 'Enter Webhook URL', tooltip: isSlack ? 'Enter the Slack Webhook URL used to send messages to the selected channel.' : 'Enter the Webhook URL used to send messages to the selected channel.', required: true, error: !!validationErrors.webhookUrl, errorMessage: validationErrors.webhookUrl }]} />
                  {isSlack && <CommonFormFields TextFieldComponent={TextField} fields={[{ key: 'channelId', label: 'Channel ID', value: formData.channelId ?? '', onChange: v => handleInputChange('channelId', v), placeholder: 'Enter Channel ID', tooltip: 'Enter the channel ID for Slack integration.', required: true, error: !!validationErrors.channelId, errorMessage: validationErrors.channelId }]} />}
                  {isTeams && <CommonFormFields TextFieldComponent={TextField} fields={[{ key: 'tenantId', label: 'Tenant ID', value: formData.tenantId ?? '', onChange: v => handleInputChange('tenantId', v), placeholder: 'Enter Tenant Id', tooltip: 'Enter the unique Tenant ID assigned to your organization by Microsoft Azure AD for Teams integration.', required: true, error: !!validationErrors.tenantId, errorMessage: validationErrors.tenantId }]} />}
                </Box>
              </FormSection>
            </Suspense>

            {formData.channelProvider ? <DashedDivider margin="24px 0" /> : null}

            {/* Authentication & Security Section - show only when a provider is selected */}
            {formData.channelProvider ? (
            <Suspense fallback={<div></div>}>
              <FormSection title="Authentication & Security">
                <Box sx={ssoConfigurationStyles.formRow}>
                  {/* Slack specific fields */}
                  {isSlack && <CommonFormFields TextFieldComponent={TextField} fields={[{ key: 'oauthToken', label: 'OAuth Token', value: formData.oauthToken ?? '', onChange: v => handleInputChange('oauthToken', v), placeholder: 'Enter OAuth Token', tooltip: 'Enter the OAuth token for Slack integration. This will be masked for security.', required: true, error: !!validationErrors.oauthToken, errorMessage: validationErrors.oauthToken, type: 'password', allowCopyPaste: true }]} />}
                  {isTeams && <CommonFormFields TextFieldComponent={TextField} fields={[
                    { key: 'clientId', label: 'Client ID', value: formData.clientId ?? '', onChange: v => handleInputChange('clientId', v), placeholder: 'Enter Client ID', tooltip: 'Enter the Client ID for Microsoft Teams integration.', required: true, error: !!validationErrors.clientId, errorMessage: validationErrors.clientId },
                    { key: 'clientSecret', label: 'Client Secret', value: formData.clientSecret ?? '', onChange: v => handleInputChange('clientSecret', v), placeholder: 'Enter Client Secret', tooltip: 'Enter the Client Secret for Microsoft Teams integration. This will be masked for security.', required: true, error: !!validationErrors.clientSecret, errorMessage: validationErrors.clientSecret, type: 'password', allowCopyPaste: true },
                  ]} />}
                </Box>
              </FormSection>
            </Suspense>
                ) : null}
              </ConfigFormShell>
  );
};

export default SetupChannelIntegration;

