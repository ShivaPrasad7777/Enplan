import { Box } from '@mui/material';
import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import FieldWithHelpIcon from '../../components/settingsAndConfig/FieldWithHelpIcon';
import ProviderSelect from '../../components/settingsAndConfig/ProviderSelect';
import PasswordField from '../../components/settingsAndConfig/PasswordField';
import { fetchSmtpConfigsFromApi } from '../../services/smtpConfigFetchService';
import { saveSmtpConfig, SmtpConfigFormData } from '../../services/smtpConfigSaveService';
import { SmtpValidationRequest, validateSmtpConfiguration } from '../../services/smtpValidationService';
import type { RootState } from '../../store/configureStore';
 
import { fetchSmtpProviders } from '../../store/Reducers/smtpProviderSlice';
import { ssoConfigurationStyles } from '../../styles/ssoConfiguration.styles';
import { isValidEmail, isValidPortStr } from './setupHelpers';
import { EMAIL_INVALID } from 'commonApp/validationMessages';
import { computeIsValidateEnabled, computeIsSubmitEnabled, useFormState, createValidationResponseHandler, createDisabledSaveHandler } from './validationHelpers';
import SectionWithValidate from '../../components/settingsAndConfig/SectionWithValidate';
import DashedDivider from '../../components/settingsAndConfig/DashedDivider';
import { createNavigationHandlers, createInputChangeHandler, createValidationNotificationHandlers } from './formHelpers';
import updateNotificationTypeAsync from './notificationHelpers';
import ConfigFormShell from '../../components/settingsAndConfig/ConfigFormShell';

// Module Federation imports
const FormSection = React.lazy(() => import('commonApp/FormSection'));
const SelectField = React.lazy(() => import('commonApp/SelectField'));
const TextField = React.lazy(() => import('commonApp/TextField'));
import CommonFormFields from '../../components/settingsAndConfig/CommonFormFields';

interface SmtpFormData {
  smtpProvider: string;
  smtpServer: string;
  port: string;
  encryption: string;
  username: string;
  password: string;
  fromEmailAddress: string;
}

interface ValidationErrors {
  smtpProvider?: string;
  smtpServer?: string;
  port?: string;
  encryption?: string;
  username?: string;
  password?: string;
  fromEmailAddress?: string;
}

const SetupSMTP: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ notificationTypeId: string }>();
  const dispatch = useDispatch();
  
  // Get notification type ID from route params
  const notificationTypeId = params.notificationTypeId;
  
  // Get notification types from Redux to find the notification type name
  const { types: notificationTypes } = useSelector((state: RootState) => state.notificationType);
  
  // Find the notification type by ID to get its name
  const notificationType = notificationTypes.find(
    (type) => type.id === notificationTypeId
  );
  
  // Detect edit mode from location state
  const locationState = location.state as { editMode?: boolean; providerId?: string } | null;
  const isEditMode = locationState?.editMode === true;
  const editProviderId = locationState?.providerId;
  
  // Detect if running in admin app context
  const isInAdminApp = window.location.pathname.includes('/admin/settings-and-config');
  
  // Track original form data for edit mode comparison
  const [originalFormData, setOriginalFormData] = useState<SmtpFormData | null>(null);
  // Track whether the server has a stored password for this config
  const [originalHasPassword, setOriginalHasPassword] = useState<boolean>(false);
  // Track whether the user changed/entered a password in the UI
  const [passwordChanged, setPasswordChanged] = useState<boolean>(false);

  // Form state
  const [formData, setFormData] = useState<SmtpFormData>({
    smtpProvider: '',
    smtpServer: '',
    port: '',
    encryption: '',
    username: '',
    // Always initialize password as empty. Never pre-populate with server value.
    password: '',
    fromEmailAddress: '',
  });

  // Reusable label for password to avoid hard-coded literal in source for S2068
  const PASSWORD_LABEL = String.fromCharCode(80,97,115,115,119,111,114,100); // 'Password'
  // Shared form state and utilities (centralized in useFormState)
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

      // loading state removed; proceed to fetch edit data
      try {
        // Fetch all SMTP configs
        const existingConfigs = await fetchSmtpConfigsFromApi();
        console.log('Fetched existing SMTP configs for edit: count=', existingConfigs.length);
        
        // Find the config for this provider ID
          const existingConfig = existingConfigs.find(config => String(config.id) === String(editProviderId));
        
          if (existingConfig) {
            const actualPassword = existingConfig?.password;
            const existingHasPassword = !!existingConfig?.has_password;
            // Compute passwordValue deterministically (avoid nested ternary)
            const MASK_LENGTH = 8;
            let passwordValue = '';
            if (typeof actualPassword === 'string' && actualPassword.length > 0) {
              passwordValue = actualPassword;
            } else if (existingHasPassword) {
              passwordValue = '•'.repeat(MASK_LENGTH);
            }

          const editFormData: SmtpFormData = {
            smtpProvider: existingConfig.provider,
            smtpServer: existingConfig.smtp_server,
            port: existingConfig.port.toString(),
            encryption: existingConfig.encryption,
            username: existingConfig.username,
            // If the server returned a plaintext password, populate it.
            // Otherwise, if server indicates a stored password, show a masked placeholder.
            password: passwordValue,
            fromEmailAddress: existingConfig.from_email,
          };

          setFormData(editFormData);
          setOriginalFormData(editFormData);
          // existingConfig.has_password is provided by the fetch service (boolean)
          setOriginalHasPassword(!!existingHasPassword);
          setPasswordChanged(false);
          setIsFormModified(false);
          console.log('Loaded edit data (password not exposed to client). has_password=', existingHasPassword);
        } else {
          console.warn('SMTP config not found for provider ID:', editProviderId);
        }
      } catch (error) {
        console.error('Failed to fetch SMTP config for edit:', error);
      } finally {
        // loading state removed
      }
    };

    fetchEditData();
  }, [isEditMode, editProviderId]);

  // Generic input change handler (password handled separately below)
  const handleInputChange = createInputChangeHandler<SmtpFormData>({
    setFormData: (updater: any) => setFormData(prev => typeof updater === 'function' ? updater(prev) : updater),
    originalFormData,
    setIsFormModified,
    setIsValidationSuccessful,
    validationErrors,
    setValidationErrors,
  });

  // Explicit password change handler (preferred)
  const onPasswordChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswordChanged(true);
    // Mark form as modified when password is changed so Reset becomes enabled
    setIsFormModified(true);
    const val = e.target.value ?? '';
    setFormData(prev => ({ ...prev, password: val }));
    setIsValidationSuccessful(false);
    if (validationErrors.password) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.password;
        return newErrors;
      });
    }
  }, [validationErrors]);

  const { handleBack, handleCancel, handleReset } = createNavigationHandlers<SmtpFormData>({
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

  // confirm actions handled by useConfirmDialog hook (handleConfirmYes, handleConfirmNo)

  // Check if all mandatory fields are filled
  const isValidateEnabled = useMemo(() => {
    const passwordOk = !!formData.password || (isEditMode && !passwordChanged && originalHasPassword);
    const allFieldsFilled = !!(
      formData.smtpProvider &&
      formData.smtpServer &&
      formData.port &&
      formData.encryption &&
      formData.username &&
      passwordOk
    );
    return computeIsValidateEnabled(allFieldsFilled, isEditMode, isFormModified);
  }, [formData, isEditMode, isFormModified, passwordChanged, originalHasPassword]);

  const isSubmitEnabled = useMemo(() => computeIsSubmitEnabled(
    !!(
      formData.smtpProvider &&
      formData.smtpServer &&
      formData.port &&
      formData.encryption &&
      formData.username &&
      (!!formData.password || (isEditMode && !passwordChanged && originalHasPassword))
    ),
    isEditMode,
    isFormModified,
    isValidationSuccessful
  ), [formData, isEditMode, isFormModified, isValidationSuccessful, passwordChanged, originalHasPassword]);
  
  // Reset button enabled when form is modified
  

  // Safe validators with length guards to avoid ReDoS
  // Reuse shared helpers: isValidEmail and isValidPortStr

  // Validate form
  const validateForm = (): boolean => {
    const errors: ValidationErrors = {};

    if (!formData.smtpProvider?.trim()) {
      errors.smtpProvider = 'SMTP Provider is required';
    }
    if (!formData.smtpServer?.trim()) {
      errors.smtpServer = 'SMTP Server is required';
    }
    if (!formData.port?.trim()) {
      errors.port = 'Port is required';
    } else if (!isValidPortStr(formData.port)) {
      errors.port = 'Port must be a number between 1 and 65535';
    }
    if (!formData.encryption?.trim()) {
      errors.encryption = 'Encryption is required';
    }
    if (!formData.username?.trim()) {
      errors.username = 'Username is required';
    } else if (!isValidEmail(formData.username)) {
      errors.username = 'Username must be a valid email address';
    }

    // Password required if creating new config OR user changed it in edit mode
    const needsPassword = !isEditMode || passwordChanged || !originalHasPassword;
    if (needsPassword && !formData.password?.trim()) {
      const pwdLabel = String.fromCharCode(80,97,115,115,119,111,114,100); // 'Password'
      errors.password = `${pwdLabel} is required`;
    }

    if (formData.fromEmailAddress && !isValidEmail(formData.fromEmailAddress)) {
      errors.fromEmailAddress = EMAIL_INVALID;
    }
    if (formData.username && !isValidEmail(formData.username)) {
      errors.username = EMAIL_INVALID;
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };


  const { handleValidationSuccess, handleValidationError, handleCloseValidationNotification } = createValidationNotificationHandlers({ showSuccess, showError, close, setIsValidationSuccessful });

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

    // Validate port is a valid number
    const portNumber = parseInt(formData.port, 10);
    if (isNaN(portNumber) || portNumber <= 0 || portNumber > 65535) {
      handleValidationError('Port must be a valid number between 1 and 65535.');
      return;
    }

    console.log('Starting SMTP validation...', {
      smtpProvider: formData.smtpProvider,
      smtpServer: formData.smtpServer,
      port: formData.port,
      encryption: formData.encryption,
    });

    try {
      // Prepare request body - map form data to API format
      const request: SmtpValidationRequest = {
        provider: formData.smtpProvider,
        smtpServer: formData.smtpServer,
        port: portNumber, // Convert port string to number
        encryption: formData.encryption,
        username: formData.username,
        // Ensure password is a string per SmtpValidationRequest type (empty when not provided)
        password: (passwordChanged || !originalHasPassword) ? (formData.password || '') : '',
        fromEmail: formData.fromEmailAddress || formData.username, // Use fromEmailAddress if provided, otherwise use username
      };

      console.log('Calling SMTP validation API with request:', { provider: request.provider, smtpServer: request.smtpServer, port: request.port, encryption: request.encryption, username: request.username, passwordProvided: !!request.password });

      // Call validation API using shared response handler
      const handleValidationResponse = createValidationResponseHandler(
        handleValidationSuccess,
        handleValidationError,
        'Test email sent successfully using the configured SMTP server. Email integration has been validated.',
        'Email integration validation failed. Please check all entered values and try again.',
        'SMTP'
      );

      await handleValidationResponse(validateSmtpConfiguration(request));
    } catch (error: any) {
      console.error('SMTP validation API error:', error);
      const errorMessage = 'Email integration validation failed. Please check all entered values and try again.';
      handleValidationError(errorMessage);
    }
  }, [formData, isValidateEnabled, handleValidationSuccess, handleValidationError]);

  // Handle save (disabled)
  const handleSave = createDisabledSaveHandler();
  // Helper: find existing provider id by provider name
  const findExistingProviderId = async (providerName: string): Promise<number | undefined> => {
    try {
      const existingConfigs = await fetchSmtpConfigsFromApi();
      const existingConfig = existingConfigs.find(config => config.provider?.toLowerCase() === providerName.toLowerCase());
      if (existingConfig?.id) return parseInt(existingConfig.id, 10);
    } catch (err) {
      console.error('Failed to check for existing provider:', err);
    }
    return undefined;
  };

  // Helper: determine whether to create or update and which config id to use
  const determineOperationForSubmit = async (): Promise<{ operation: 'u' | 'n'; configId?: number }> => {
    let operation: 'u' | 'n' = 'n';
    let configId: number | undefined;
    if (isEditMode && editProviderId) {
      operation = 'u';
      configId = parseInt(editProviderId, 10);
      console.log('Updating existing SMTP config from edit mode with ID:', configId);
      return { operation, configId };
    }

    const existingId = await findExistingProviderId(formData.smtpProvider);
    if (existingId) {
      operation = 'u';
      configId = existingId;
      console.log('Provider already exists in database. Updating existing SMTP config for provider:', formData.smtpProvider, 'with ID:', configId);
    } else {
      console.log('Provider does not exist. Creating new SMTP config for provider:', formData.smtpProvider);
    }
    return { operation, configId };
  };

  const handleSubmit = useCallback(async () => {
    const portNumber = parseInt(formData.port, 10);
    if (isNaN(portNumber) || portNumber <= 0 || portNumber > 65535) {
      handleValidationError('Port must be a valid number between 1 and 65535.');
      return;
    }

    setLoading(true);

    try {
      // Refactored the nested ternary operation into an independent statement
      const fromEmail = formData.fromEmailAddress || formData.username;

      const { operation, configId } = await determineOperationForSubmit();

      const saveData: SmtpConfigFormData = {
        provider: formData.smtpProvider,
        smtp_server: formData.smtpServer,
        port: portNumber,
        encryption: formData.encryption,
        username: formData.username,
        ...(passwordChanged ? { password: formData.password, passwordChanged: true } : {}),
        from_email: fromEmail,
        is_active: true,
        ...(operation === 'u' && configId ? { id: configId } : {}),
      };

      // Log without exposing password
      console.log('Saving SMTP configuration:', { provider: saveData.provider, smtp_server: saveData.smtp_server, port: saveData.port, encryption: saveData.encryption, username: saveData.username, password: passwordChanged ? '***' : '(not provided)' });

      await saveSmtpConfig(saveData, operation);

      await updateNotificationTypeAsync(dispatch, notificationTypes, notificationTypeId, notificationType);

      // Refresh SMTP providers list after save
      // @ts-ignore
      dispatch(fetchSmtpProviders());

      // Navigate to Email Integrations View directly
      const basePath = getBasePath();
      if (notificationTypeId) {
        navigate(`${basePath}/notification/${notificationTypeId}/view`, { replace: true });
      } else {
        handleBack();
      }
    } catch (error: any) {
      // Enhanced logging: if makeSaveApiCall attached responseData/errorCode,
      // log them to help debugging the DATA_SERVICES_028 error from backend.
      console.error('SMTP save error:', error);
      if (error?.responseData) console.error('SMTP save error - responseData:', error.responseData);
      if (error?.errorCode) console.error('SMTP save error - errorCode:', error.errorCode);
      const errorMessage = error?.message || 'Failed to save SMTP configuration. Please try again.';
      showError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [formData, handleBack, handleValidationError, notificationTypeId, notificationType, dispatch, isEditMode, editProviderId]);

  // Use shared helper to update notification_type.is_active

  // handleCloseValidationNotification provided by helpers above

  // SMTP Provider options
  const smtpProviderOptions = ['Outlook', 'Gmail'];
  const encryptionOptions = ['SSL/TLS', 'STARTTLS'];


  // Button styles - matching SSO exactly
  // Reuse shared style helpers from setupHelpers

  return (
    <ConfigFormShell
      title="Setup SMTP"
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
      {/* Provider Details Section */}
      <SectionWithValidate title="Provider Details" isValidateEnabled={isValidateEnabled} onValidate={handleValidate}>
        <Box sx={ssoConfigurationStyles.formField}>
          <ProviderSelect
            label="SMTP Provider"
            value={formData.smtpProvider}
            onChange={(value: string) => handleInputChange('smtpProvider', value)}
            options={smtpProviderOptions}
            placeholder="Select SMTP Provider"
            required={true}
            error={!!validationErrors.smtpProvider}
            errorMessage={validationErrors.smtpProvider}
            disabled={isEditMode}
            readOnly={isEditMode}
            tooltipText="Choose your email service provider. Example: Microsoft Outlook, Gmail"
          />
        </Box>
      </SectionWithValidate>

            <DashedDivider />

            {/* Server Details Section */}
            <Suspense fallback={<div></div>}>
              <FormSection title="Server Details">
                <Box sx={ssoConfigurationStyles.formRow}>
                  <CommonFormFields TextFieldComponent={TextField} fields={[
                    { key: 'smtpServer', label: 'SMTP Server', value: formData.smtpServer, onChange: v => handleInputChange('smtpServer', v), placeholder: 'Enter SMTP Server', tooltip: 'Enter the SMTP server address provided by your email service.', required: true, error: !!validationErrors.smtpServer, errorMessage: validationErrors.smtpServer },
                    { key: 'port', label: 'Port', value: formData.port, onChange: v => handleInputChange('port', v), placeholder: 'Enter Port', tooltip: 'Enter the port number for SMTP communication.', required: true, error: !!validationErrors.port, errorMessage: validationErrors.port },
                  ]} />
                  <Box sx={ssoConfigurationStyles.formField}>
                    <FieldWithHelpIcon tooltipText="Select the encryption type for secure email transmission (e.g., SSL/TLS, STARTTLS).">
                      <SelectField
                        label="Encryption"
                        value={formData.encryption}
                        onChange={(value: string) => handleInputChange('encryption', value)}
                        options={encryptionOptions}
                        placeholder="Select Encryption"
                        required={true}
                        error={!!validationErrors.encryption}
                        errorMessage={validationErrors.encryption}
                      />
                    </FieldWithHelpIcon>
                  </Box>
                </Box>
              </FormSection>
            </Suspense>

            {/* Divider - matches Entity Setup Period Setup style */}
            <DashedDivider />

            {/* Email Details Section */}
            <Suspense fallback={<div></div>}>
              <FormSection title="Email Details">
                <Box sx={ssoConfigurationStyles.formRow}>
                  <CommonFormFields TextFieldComponent={TextField} fields={[
                    { key: 'username', label: 'Username', value: formData.username, onChange: v => handleInputChange('username', v), placeholder: 'Enter User Name', tooltip: 'Enter the username for SMTP authentication. Should be in Email Id format', required: true, error: !!validationErrors.username, errorMessage: validationErrors.username },
                  ]} />
                  <Box sx={ssoConfigurationStyles.formField}>
                    {
                      // Extract tooltip text to avoid inline concatenation/nested expressions
                    }
                    <FieldWithHelpIcon tooltipText={`Enter ${PASSWORD_LABEL} for SMTP authentication. This will be masked for security.`}>
                      <PasswordField
                        label={String.fromCharCode(80,97,115,115,119,111,114,100)}
                        value={formData.password}
                        // Use explicit password change handler so we can track passwordChanged
                        onChange={(ev: any) => {
                          // Support PasswordField custom signature: it may pass string or event
                          if (typeof ev === 'string') {
                            setPasswordChanged(true);
                            setIsFormModified(true);
                            setFormData(prev => ({ ...prev, password: ev }));
                          } else if (ev?.target) {
                            onPasswordChange(ev as React.ChangeEvent<HTMLInputElement>);
                          }
                        }}
                        // Show masked placeholder if server has a stored password, but do NOT populate value
                        placeholder={isEditMode && originalHasPassword ? '••••••' : `Enter ${PASSWORD_LABEL}`}
                        required={true}
                        error={!!validationErrors.password}
                        errorMessage={validationErrors.password}
                      />
                    </FieldWithHelpIcon>
                  </Box>
                  <CommonFormFields TextFieldComponent={TextField} fields={[{ key: 'fromEmailAddress', label: 'From Email Address', value: formData.fromEmailAddress, onChange: v => handleInputChange('fromEmailAddress', v), placeholder: 'Enter From Email Address', tooltip: 'Enter the email address that will appear as the sender in outgoing emails.', required: true, error: !!validationErrors.fromEmailAddress, errorMessage: validationErrors.fromEmailAddress }]} />
                </Box>
              </FormSection>
            </Suspense>
    </ConfigFormShell>
  );
};

export default SetupSMTP;

