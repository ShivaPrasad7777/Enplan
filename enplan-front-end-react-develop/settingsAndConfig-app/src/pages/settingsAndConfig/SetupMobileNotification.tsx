import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
// Import shared phone number validation error messages
import { PHONE_NUMBER_REQUIRED, PHONE_NUMBER_NUMERIC, PHONE_NUMBER_LENGTH, REQUIRED_FIELD } from 'commonApp/validationMessages';
import { Box} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import type { RootState } from '../../store/configureStore';
import FieldWithHelpIcon from '../../components/settingsAndConfig/FieldWithHelpIcon';
import ProviderSelect from '../../components/settingsAndConfig/ProviderSelect';
import { ssoConfigurationStyles } from '../../styles/ssoConfiguration.styles';
import useConfirmDialog from '../../hooks/useConfirmDialog';
import useValidationNotification from '../../hooks/useValidationNotification';
import { createNavigationHandlers, createInputChangeHandler, createValidationNotificationHandlers } from './formHelpers';
import ConfigFormShell from '../../components/settingsAndConfig/ConfigFormShell';
import { getBasePathFromPathname } from './setupHelpers';
import { hasAllFields as helperHasAllFields, computeIsValidateEnabled, computeIsSubmitEnabled, getMobileNotificationFields } from './validationHelpers';
import { validatePhoneNumber, validatePhoneNumberLength } from '../../utils/formValidationUtils';

import SectionWithValidate from '../../components/settingsAndConfig/SectionWithValidate';
import DashedDivider from '../../components/settingsAndConfig/DashedDivider';
import { validateMobileSmsTwilioCredentials, validateMobileWhatsappTwilioCredentials, validateMobileNexmoCredentials } from '../../services/mobileNotificationValidationService';
import { fetchSmsGatewaysFromApi, SmsGatewayEntry } from '../../services/smsGatewayFetchService';
import { fetchSmsGatewayCredentialsFromApi } from '../../services/smsGatewayCredentialsFetchService';
import { saveSmsGatewayCredentials, SmsGatewayCredentialsFormData } from '../../services/smsGatewayCredentialsSaveService';
import { fetchWhatsappGatewayCredentialsFromApi } from '../../services/whatsappGatewayCredentialsFetchService';
import { saveWhatsappGatewayCredentials, WhatsappGatewayCredentialsFormData } from '../../services/whatsappGatewayCredentialsSaveService';
import updateNotificationTypeAsync from './notificationHelpers';
// Module federation icon utils are imported where needed in components

// Module Federation imports
const FormSection = React.lazy(() => import('commonApp/FormSection'));
const TextField = React.lazy(() => import('commonApp/TextField'));
const ReadOnlyTextField = React.lazy(() => import('commonApp/ReadOnlyTextField'));
import CommonFormFields from '../../components/settingsAndConfig/CommonFormFields';

type NotificationProvider = 'SMS' | 'WhatsApp' | '';

interface MobileFormData {
  notificationProvider: NotificationProvider;
  appProvider: 'Twilio';
  // Twilio/WhatsApp fields
  accountSid: string;
  authToken: string;
  phoneNumber: string;
  // Nexmo fields (only for SMS Nexmo)
  apiKey?: string;
  apiSecret?: string;
  brandName?: string;
}

interface ValidationErrors {
  notificationProvider?: string;
  smsGatewayProvider?: string;
  accountSid?: string;
  authToken?: string;
  phoneNumber?: string;
  apiKey?: string;
  apiSecret?: string;
  brandName?: string;
}

const DEFAULT_SUCCESS_VALIDATION_MESSAGE =
  'Mobile push notification test successful. Your device has been successfully validated.';

const SetupMobileNotification: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const params = useParams<{ notificationTypeId: string }>();
  const dispatch = useDispatch();

  const notificationTypeId = params.notificationTypeId;
  const { types: notificationTypes } = useSelector((state: RootState) => state.notificationType);
  const notificationType = useMemo(() => {
    return notificationTypes.find(nt => String(nt.id) === String(notificationTypeId));
  }, [notificationTypes, notificationTypeId]);

  const locationState = location.state ? (location.state as { editMode?: boolean; providerType?: 'SMS' | 'WhatsApp'; providerId?: string } | null) : null;
  const isEditMode = locationState?.editMode === true;
  const editProviderType = locationState?.providerType;
  const editProviderId = locationState?.providerId;

  const isInAdminApp = window.location.pathname.includes('/admin/settings-and-config');

  const [originalFormData, setOriginalFormData] = useState<MobileFormData | null>(null);
  const [formData, setFormData] = useState<MobileFormData>(() => ({
    notificationProvider: editProviderType ?? '',
    appProvider: 'Twilio',
    accountSid: '',
    authToken: '',
    phoneNumber: '',
    apiKey: '',
    apiSecret: '',
    brandName: '',
  }));

  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [isFormModified, setIsFormModified] = useState(false);
  const [isValidationSuccessful, setIsValidationSuccessful] = useState(false);
  const [smsGateways, setSmsGateways] = useState<SmsGatewayEntry[]>([]);
  const [selectedSmsGatewayName, setSelectedSmsGatewayName] = useState<string>('');
  const [originalSelectedSmsGatewayName, setOriginalSelectedSmsGatewayName] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const { confirmOpen, confirmMessage, openConfirm, handleConfirmYes, handleConfirmNo } = useConfirmDialog();
  const { validationNotification, showSuccess, showError, close } = useValidationNotification();

  const getBasePath = () => getBasePathFromPathname(location.pathname);

  function collectNexmoErrors(): ValidationErrors {
    const errors: ValidationErrors = {};
    if (!formData.apiKey?.trim()) errors.apiKey = REQUIRED_FIELD('API Key');
    if (!formData.apiSecret?.trim()) errors.apiSecret = REQUIRED_FIELD('API Secret');
    if (!formData.brandName?.trim()) errors.brandName = REQUIRED_FIELD('Brand Name');
    return errors;
  }

  function collectNonNexmoErrors(): ValidationErrors {
    const errors: ValidationErrors = {};
    if (!formData.accountSid?.trim()) errors.accountSid = REQUIRED_FIELD('Account SID');
    if (!formData.authToken?.trim()) errors.authToken = REQUIRED_FIELD('Auth Token');
    const phone = formData.phoneNumber?.trim();
    if (!phone) {
      errors.phoneNumber = PHONE_NUMBER_REQUIRED;
    } else if (!validatePhoneNumber(phone)) {
      errors.phoneNumber = PHONE_NUMBER_NUMERIC;
    } else if (!validatePhoneNumberLength(phone)) {
      errors.phoneNumber = PHONE_NUMBER_LENGTH;
    }
    return errors;
  }

  const collectSmsErrors = (isNexmo: boolean): ValidationErrors => {
    const errors: ValidationErrors = {};
    if (!selectedSmsGatewayName) {
      errors.smsGatewayProvider = REQUIRED_FIELD('SMS Gateway Provider');
      return errors;
    }
    return isNexmo ? collectNexmoErrors() : collectNonNexmoErrors();
  };

  const validateForm = (): boolean => {
    if (!formData.notificationProvider) {
      setValidationErrors({ notificationProvider: REQUIRED_FIELD('Notification Provider') });
      return false;
    }

    let errors: ValidationErrors = {};
    if (formData.notificationProvider === 'SMS') {
      const selectedGateway = smsGateways.find(g => g.name === selectedSmsGatewayName);
      const selectedGatewayNameLower = selectedGateway?.name?.toLowerCase() ?? '';
      const isNexmo = selectedGatewayNameLower.includes('nexmo') || selectedGatewayNameLower.includes('vonage');
      errors = collectSmsErrors(isNexmo);
    } else if (formData.notificationProvider === 'WhatsApp') {
      if (!formData.accountSid?.trim()) errors.accountSid = REQUIRED_FIELD('Account SID');
      if (!formData.authToken?.trim()) errors.authToken = REQUIRED_FIELD('Auth Token');
      const phone = formData.phoneNumber?.trim();
      if (!phone) {
        errors.phoneNumber = PHONE_NUMBER_REQUIRED;
      } else if (!validatePhoneNumber(phone)) {
        errors.phoneNumber = PHONE_NUMBER_NUMERIC;
      } else if (!validatePhoneNumberLength(phone)) {
        errors.phoneNumber = PHONE_NUMBER_LENGTH;
      }
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const { handleBack, handleCancel, handleReset } = createNavigationHandlers<MobileFormData>({
    navigate,
    location,
    getBasePath,
    isFormModified,
    isEditMode,
    originalFormData,
    setFormData: (val: any) => setFormData(prev => typeof val === 'function' ? val(prev) : val),
    setValidationErrors,
    setIsFormModified,
    setIsValidationSuccessful,
    openConfirm,
  });

  const handleInputChange = createInputChangeHandler<MobileFormData>({
    setFormData: (updater: any) => setFormData(prev => typeof updater === 'function' ? updater(prev) : updater),
    originalFormData,
    setIsFormModified,
    setIsValidationSuccessful,
    validationErrors,
    setValidationErrors,
  });

  // Load edit data (if coming from Mobile view Edit button)
  useEffect(() => {
    const pickMatchingGatewayName = (gatewayName: string) => {
      if (!gatewayName) return '';
      const gLower = gatewayName.toLowerCase();
      const matchingGateway = smsGateways.find(g => {
        const n = (g.name ?? '').toLowerCase();
        return n === gLower || n.includes(gLower) || gLower.includes(n);
      });
      return matchingGateway ? matchingGateway.name : gatewayName;
    };

    const detectGatewayFromRecord = (record: any) => {
      const gatewayName = record.gateway_name ?? '';
      if (gatewayName && gatewayName.trim() !== '') return pickMatchingGatewayName(gatewayName);
      const looksLikeNexmo = !!(record.api_key || record.api_secret || record.brand_name);
      if (!looksLikeNexmo) return '';
      const nx = smsGateways.find(g => (g.name ?? '').toLowerCase().includes('nexmo') || (g.name ?? '').toLowerCase().includes('vonage'));
      return nx ? nx.name : 'Nexmo';
    };

    const loadEditData = async () => {
      console.debug('[SetupMobileNotification] loadEditData called', { isEditMode, editProviderType, editProviderId, locationState });
      if (!isEditMode || !editProviderType || !editProviderId) return;

      try {
        if (editProviderType === 'SMS') {
          console.debug('[SetupMobileNotification] Loading SMS record for edit, id=', editProviderId);
          const existing = await fetchSmsGatewayCredentialsFromApi();
          const record = existing.find(r => String(r.id) === String(editProviderId));
          if (!record) return;

          const selectedName = detectGatewayFromRecord(record);
          setSelectedSmsGatewayName(selectedName);
          setOriginalSelectedSmsGatewayName(selectedName);

          const loaded: MobileFormData = {
            notificationProvider: 'SMS',
            appProvider: 'Twilio',
            accountSid: record.account_sid ?? '',
            authToken: record.auth_token ?? '',
            phoneNumber: record.phone_number ?? '',
            apiKey: record.api_key ?? '',
            apiSecret: record.api_secret ?? '',
            brandName: record.brand_name ?? '',
          };
          setFormData(loaded);
          setOriginalFormData(loaded);
          setIsFormModified(false);
        } else {
          console.debug('[SetupMobileNotification] Loading WhatsApp record for edit, id=', editProviderId);
          const existing = await fetchWhatsappGatewayCredentialsFromApi();
          const record = existing.find(r => String(r.id) === String(editProviderId));
          if (!record) return;
          const loaded: MobileFormData = {
            notificationProvider: 'WhatsApp',
            appProvider: 'Twilio',
            accountSid: record.account_sid ?? '',
            authToken: record.auth_token ?? '',
            phoneNumber: record.phone_number ?? '',
            apiKey: '',
            apiSecret: '',
            brandName: '',
          };
          setFormData(loaded);
          setOriginalFormData(loaded);
          setIsFormModified(false);
        }
      } catch (e) {
        console.error('Failed to load edit data for Mobile Notification:', e);
      }
    };
    loadEditData().catch(e => console.error('loadEditData failed', e));
  }, [isEditMode, editProviderType, editProviderId, smsGateways]);

  useEffect(() => {
    // Load available SMS gateway providers for SMS option
    const loadGateways = async () => {
      try {
        const list = await fetchSmsGatewaysFromApi();
        setSmsGateways(list);
      } catch (e) {
        console.warn('Failed to load sms gateways', e);
      }
    };
    loadGateways().catch(e => console.warn('loadGateways failed', e));
  }, []);

  // Clear selected SMS gateway when provider changes away from SMS
  useEffect(() => {
    if (formData.notificationProvider !== 'SMS') {
      setSelectedSmsGatewayName('');
    }
  }, [formData.notificationProvider]);

  // Restore selected gateway when the form is reset (isFormModified -> false)
  useEffect(() => {
    if (!isFormModified && originalSelectedSmsGatewayName) {
      setSelectedSmsGatewayName(originalSelectedSmsGatewayName);
    }
  }, [isFormModified, originalSelectedSmsGatewayName]);

  // If edit mode is known up-front, lock provider selection and set appProvider
  useEffect(() => {
    if (isEditMode && editProviderType) {
      setFormData(prev => ({
        ...prev,
        notificationProvider: editProviderType,
        appProvider: 'Twilio',
      }));
    }
  }, [isEditMode, editProviderType]);

  const isValidateEnabled = useMemo(() => {
    if (!formData.notificationProvider) return false;

    if (formData.notificationProvider === 'SMS') {
      if (!selectedSmsGatewayName) return false;

      const selectedGateway = smsGateways.find(g => g.name === selectedSmsGatewayName);
      const selectedGatewayNameLower = selectedGateway?.name?.toLowerCase() ?? '';

      const isNexmo = selectedGatewayNameLower.includes('nexmo') || selectedGatewayNameLower.includes('vonage');
      let fieldsFilled = false;
      if (isNexmo) {
        fieldsFilled = helperHasAllFields([formData.apiKey, formData.apiSecret, formData.brandName]);
      } else {
        fieldsFilled = helperHasAllFields([formData.accountSid, formData.authToken, formData.phoneNumber]);
      }

      return computeIsValidateEnabled(fieldsFilled, isEditMode, isFormModified);
    }

    if (formData.notificationProvider === 'WhatsApp') {
      const allFieldsFilled = helperHasAllFields([formData.accountSid, formData.authToken, formData.phoneNumber]);
      return computeIsValidateEnabled(allFieldsFilled, isEditMode, isFormModified);
    }

    return false;
  }, [formData, selectedSmsGatewayName, smsGateways, isEditMode, isFormModified]);

  const isSubmitEnabled = useMemo(() => computeIsSubmitEnabled(isValidateEnabled, isEditMode, isFormModified, isValidationSuccessful), [isValidateEnabled, isEditMode, isFormModified, isValidationSuccessful]);

  const { handleValidationSuccess, handleValidationError, handleCloseValidationNotification } = createValidationNotificationHandlers({ showSuccess, showError, close, setIsValidationSuccessful });

  const providerSelectionComponent = useMemo(() => {
    if (formData.notificationProvider === 'SMS') {
      return (
        <Box sx={ssoConfigurationStyles.formField}>
          <ProviderSelect
            label="SMS Gateway Provider"
            value={selectedSmsGatewayName}
            onChange={(value: string) => {
              setSelectedSmsGatewayName(value);
              setIsFormModified(true);
              setIsValidationSuccessful(false);
            }}
            options={smsGateways.map(g => g.name)}
            placeholder="Select SMS Gateway Provider"
            required={true}
            error={!!validationErrors.smsGatewayProvider}
            errorMessage={validationErrors.smsGatewayProvider}
            disabled={false}
            readOnly={false}
            tooltipText="Select the SMS gateway provider (e.g., Twilio, Nexmo)."
          />
        </Box>
      );
    }

    if (formData.notificationProvider === 'WhatsApp') {
      return (
        <Box sx={{
          ...ssoConfigurationStyles.formField,
          '& .MuiOutlinedInput-root': {
            backgroundColor: 'transparent !important',
            overflow: 'hidden',
            borderRadius: '8px',
            borderLeft: '1px solid #e6e6e6 !important'
          },
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: '#e6e6e6 !important'
          },
          '& .Mui-disabled': {
            backgroundColor: 'transparent !important'
          }
        }}>
          <FieldWithHelpIcon tooltipText="App provider for WhatsApp (fixed)">
            <ReadOnlyTextField
              label="App Provider"
              value={formData.appProvider}
              placeholder="Twilio"
              error={false}
              errorMessage=""
            />
          </FieldWithHelpIcon>
        </Box>
      );
    }

    return null;
  }, [formData.notificationProvider, selectedSmsGatewayName, smsGateways, validationErrors]);

  const authFieldsComponent = useMemo(() => {
    if (formData.notificationProvider === 'SMS') {
      const gatewayNameLower = selectedSmsGatewayName?.toLowerCase() ?? '';
      const isNexmo = gatewayNameLower.includes('nexmo') || gatewayNameLower.includes('vonage');
      if (isNexmo) {
        return (
          <CommonFormFields
            fields={[
              { key: 'apiKey', label: 'API Key', value: formData.apiKey ?? '', onChange: v => handleInputChange('apiKey', v), placeholder: 'Enter API Key', tooltip: 'Enter the Nexmo (Vonage) API Key for authentication.', required: true, error: !!validationErrors.apiKey, errorMessage: validationErrors.apiKey },
              { key: 'apiSecret', label: 'API Secret', value: formData.apiSecret ?? '', onChange: v => handleInputChange('apiSecret', v), placeholder: 'Enter API Secret', tooltip: 'Enter the Nexmo API Secret for secure communication.', required: true, error: !!validationErrors.apiSecret, errorMessage: validationErrors.apiSecret, type: 'password', allowCopyPaste: true, inputName: 'mobile-nexmo-api-secret', inputId: 'mobile-nexmo-api-secret' },
              { key: 'brandName', label: 'Brand Name', value: formData.brandName ?? '', onChange: v => handleInputChange('brandName', v), placeholder: 'Enter Brand Name', tooltip: 'Enter the brand name to display in SMS messages for user recognition.', required: true, error: !!validationErrors.brandName, errorMessage: validationErrors.brandName },
            ]}
            TextFieldComponent={TextField}
          />
        );
      }

      return (
        <CommonFormFields
          fields={getMobileNotificationFields(formData, validationErrors, handleInputChange)}
          TextFieldComponent={TextField}
        />
      );
    }

    if (formData.notificationProvider === 'WhatsApp') {
      return (
        <CommonFormFields
          fields={getMobileNotificationFields(formData, validationErrors, handleInputChange)}
          TextFieldComponent={TextField}
        />
      );
    }

    return null;
  }, [formData, selectedSmsGatewayName, validationErrors, smsGateways, handleInputChange]);

  const handleValidate = useCallback(async () => {
    if (!isValidateEnabled) return;
    
    if (!validateForm()) {
      handleValidationError('Validation Failed');
      return;
    }

    try {
      let resp: any = null;
      
      if (formData.notificationProvider === 'WhatsApp') {
        // WhatsApp validation
        const request = {
          accountSid: formData.accountSid,
          authToken: formData.authToken,
          phoneNumber: formData.phoneNumber,
        };
        resp = await validateMobileWhatsappTwilioCredentials(request);
      } else if (formData.notificationProvider === 'SMS') {
        const selectedGateway = smsGateways.find(g => g.name === selectedSmsGatewayName);
        const selectedGatewayNameLower = selectedGateway?.name?.toLowerCase() ?? '';

        const isNexmo = selectedGatewayNameLower.includes('nexmo') || selectedGatewayNameLower.includes('vonage');
        if (isNexmo) {
          // Nexmo validation
          const request = {
            apiKey: formData.apiKey ?? '',
            apiSecret: formData.apiSecret ?? '',
            brandName: formData.brandName ?? '',
          };
          resp = await validateMobileNexmoCredentials(request);
        } else {
          // Twilio validation
          const request = {
            accountSid: formData.accountSid,
            authToken: formData.authToken,
            phoneNumber: formData.phoneNumber,
          };
          resp = await validateMobileSmsTwilioCredentials(request);
        }
      }

      if (resp?.success === true) {
        handleValidationSuccess(DEFAULT_SUCCESS_VALIDATION_MESSAGE);
      } else {
        handleValidationError('Mobile push notification test failed. Please check all entered values and try again.');
      }
    } catch (e: any) {
      handleValidationError('Mobile push notification test failed. Please check all entered values and try again.');
    }
  }, [isValidateEnabled, formData, selectedSmsGatewayName, smsGateways, handleValidationSuccess, handleValidationError]);

  // Save is disabled per requirements
  const handleSave = useCallback(() => {}, []);

  // Helpers for saving flows (extracted to reduce cognitive complexity in handleSubmit)
  const resolveSelectedGateway = () => {
    return smsGateways.find(g => g.name === selectedSmsGatewayName) ||
      smsGateways.find(g => g.name?.toLowerCase().includes(selectedSmsGatewayName?.toLowerCase() ?? '') );
  };

  const performSaveSms = async () => {
    const selectedGateway = resolveSelectedGateway();
    const gatewayName = selectedGateway?.name ?? selectedSmsGatewayName ?? 'Twilio';

    const existing = await fetchSmsGatewayCredentialsFromApi();
    const existingAnySmsGateway = existing?.[0];
    const shouldUpdate = Boolean(existingAnySmsGateway) || (isEditMode && !!editProviderId);
    const op: 'n' | 'u' = shouldUpdate ? 'u' : 'n';
    const idToUse = (() => {
      if (isEditMode && editProviderId) return Number(editProviderId);
      if (existingAnySmsGateway?.id) return Number(existingAnySmsGateway.id);
      return undefined;
    })();

    const nameLower = gatewayName.toLowerCase();
    const isNexmo = nameLower.includes('nexmo') || nameLower.includes('vonage');
    const baseSaveData: Partial<SmsGatewayCredentialsFormData> = { gateway_name: gatewayName, is_active: true };

    if (isNexmo) {
      const saveData: SmsGatewayCredentialsFormData = {
        ...baseSaveData as SmsGatewayCredentialsFormData,
        api_key: formData.apiKey ?? '',
        api_secret: formData.apiSecret ?? '',
        brand_name: formData.brandName ?? '',
      };
      if (op === 'u' && idToUse) saveData.id = idToUse;
      console.debug('Saving SMS gateway (Nexmo) payload:', { saveData, op, idToUse, gatewayName, existingAnySmsGateway });
      await saveSmsGatewayCredentials(saveData, op);
      return;
    }

    const saveData: SmsGatewayCredentialsFormData = {
      ...baseSaveData as SmsGatewayCredentialsFormData,
      account_sid: formData.accountSid,
      auth_token: formData.authToken,
      phone_number: formData.phoneNumber,
    };
    if (op === 'u' && idToUse) saveData.id = idToUse;
    console.debug('Saving SMS gateway (Twilio/fallback) payload:', { saveData, op, idToUse, gatewayName, existingAnySmsGateway });
    await saveSmsGatewayCredentials(saveData, op);
  };

  const performSaveWhatsapp = async () => {
    const existing = await fetchWhatsappGatewayCredentialsFromApi();
    const existingTwilio = existing.find(r => (r.gateway_name ?? '').toLowerCase() === 'twilio');
    let op: 'n' | 'u' = 'n';
    if (existingTwilio || (isEditMode && !!editProviderId)) {
      op = 'u';
    }
    // Determine id to use: prefer editProviderId, otherwise existingTwilio.id if present
    let idToUse: number | undefined;
    if (isEditMode && editProviderId) {
      idToUse = Number(editProviderId);
    } else if (existingTwilio?.id) {
      idToUse = Number(existingTwilio.id);
    } else {
      idToUse = undefined;
    }

    const saveData: WhatsappGatewayCredentialsFormData = {
      gateway_name: 'Twilio',
      account_sid: formData.accountSid,
      auth_token: formData.authToken,
      phone_number: formData.phoneNumber,
      is_active: true,
    };
    if (op === 'u' && idToUse) saveData.id = idToUse;
    console.debug('Saving WhatsApp gateway payload:', { saveData, op, idToUse });
    await saveWhatsappGatewayCredentials(saveData, op);
  };

  const handleSubmit = useCallback(async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      const provider = formData.notificationProvider;

      if (provider === 'SMS') {
        await performSaveSms();
      } else if (provider === 'WhatsApp') {
        await performSaveWhatsapp();
      }

      // Update notification_type.is_active so the notification list shows "View"
      await updateNotificationTypeAsync(dispatch, notificationTypes, notificationTypeId, notificationType);

      // Navigate to Mobile view directly (match Channel/SMTP behavior)
      const basePath = getBasePath();
      const idToUse = notificationType?.id ?? notificationTypeId;
      if (idToUse) {
        navigate(`${basePath}/notification/${idToUse}/view`, { replace: true });
      } else {
        handleBack();
      }
    } catch (e: any) {
      console.error('Mobile notification save error:', e);
      handleValidationError(e?.message ?? 'Failed to save Mobile Notification configuration. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [formData, selectedSmsGatewayName, notificationTypeId, notificationType, dispatch, isEditMode, editProviderId, handleBack, handleValidationError]);

  // Note: local helper aliases were removed as they were unused; keep original imports available.

  return (
    <ConfigFormShell
      title="Configure Mobile Notification"
      isInAdminApp={isInAdminApp}
      isFormModified={isFormModified}
      isSaveLoading={loading}
      isNextDisabled={loading || !isSubmitEnabled}
      onBack={handleBack}
      onReset={handleReset}
      onCancel={handleCancel}
      onSave={handleSave}
      onNext={() => { handleSubmit().catch(e => console.error('handleSubmit failed', e)); }}
      confirmOpen={confirmOpen}
      confirmMessage={confirmMessage}
      handleConfirmYes={handleConfirmYes}
      handleConfirmNo={handleConfirmNo}
      validationNotification={validationNotification}
      closeValidationNotification={handleCloseValidationNotification}
    >
      {/* Provider & Authentication Section */}
      <SectionWithValidate title="Provider & Authentication" isValidateEnabled={isValidateEnabled} onValidate={handleValidate}>
        <Box sx={ssoConfigurationStyles.formField}>
          <ProviderSelect
            label="Notification Provider"
            value={formData.notificationProvider}
            onChange={(value: string) => handleInputChange('notificationProvider', value)}
            options={['SMS', 'WhatsApp']}
            placeholder="Select Notification Provider"
            required={true}
            error={!!validationErrors.notificationProvider}
            errorMessage={validationErrors.notificationProvider}
            disabled={isEditMode}
            readOnly={isEditMode}
            tooltipText="Select the notification channel (e.g., SMS, WhatsApp) for sending alerts."
          />
        </Box>
        {providerSelectionComponent}
      </SectionWithValidate>

            {/* Divider before Authentication Details - show only when a provider is selected */}
            {formData.notificationProvider ? <DashedDivider /> : null}

            {/* Authentication Details Section - show only when a provider is selected */}
            {formData.notificationProvider ? (
            <Suspense fallback={<div></div>}>
              <FormSection title="Authentication Details">
                <Box sx={ssoConfigurationStyles.formRow}>
                  {authFieldsComponent}
                </Box>
              </FormSection>
            </Suspense>
            ) : null}
    </ConfigFormShell>
  );
};

export default SetupMobileNotification;


