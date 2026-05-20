import React, { Suspense, useState, useMemo, useEffect, useRef } from "react";
import { Box, Container } from "@mui/material";
import { useDispatch } from 'react-redux';
import FieldWithHelpIcon from '../../components/settingsAndConfig/FieldWithHelpIcon';
import { Security } from '@carbon/icons-react';
import { useNavigate, useLocation } from "react-router-dom";
import { ssoConfigurationStyles } from "../../styles/ssoConfiguration.styles";
import { getBasePathFromPathname } from './setupHelpers';
import ValidateButton from '../../components/settingsAndConfig/ValidateButton';
import { validateTwilioCredentials, validateNexmoCredentials } from '../../services/smsValidationService';
import { validateEmailCredentials } from '../../services/emailValidationService';
import { validateAuthenticatorAppCredentials, normalizeAuthProtocolForValidation } from '../../services/authenticatorAppValidationService';
import { saveAuthenticationMethodMaster, AuthenticationMethodMasterFormData } from '../../services/authenticationMethodMasterSaveService';
import { saveAuthenticatorAppConfig, AuthenticatorAppConfigFormData } from '../../services/authenticatorAppConfigSaveService';
import { saveSmsGatewayCredentials, SmsGatewayCredentialsFormData } from '../../services/smsGatewayCredentialsSaveService';
import { saveTwoFactorAuthConfig, TwoFactorAuthConfigFormData } from '../../services/twoFactorAuthConfigSaveService';
import { saveTwoFactorAuthEmailDetails, TwoFactorAuthEmailDetailsFormData } from '../../services/twoFactorAuthEmailDetailsSaveService';
import { saveEmailGatewayCredentials, EmailGatewayCredentialsFormData } from '../../services/emailGatewayCredentialsSaveService';
import { fetchTwoFactorAuthConfigsFromApi } from '../../services/twoFactorAuthConfigFetchService';
import { fetchSmsGatewayCredentialsFromApi } from '../../services/smsGatewayCredentialsFetchService';
import { fetchEmailGatewayCredentialsFromApi } from '../../services/emailGatewayCredentialsFetchService';
import { fetchTwoFactorAuthEmailDetailsFromApi } from '../../services/twoFactorAuthEmailDetailsFetchService';
import { fetchAuthenticatorAppConfigsFromApi } from '../../services/authenticatorAppConfigFetchService';
import { validateEmail, validatePhoneNumber, validatePhoneNumberLength, validateRetryLimit } from '../../utils/formValidationUtils';
import { PHONE_NUMBER_NUMERIC, PHONE_NUMBER_LENGTH, EMAIL_INVALID } from 'commonApp/validationMessages';
import { setHasConfigs } from '../../store/Reducers/mfaConfigSlice';
import { fetchAuthenticationMethodMasters } from '../../store/Reducers/authenticationMethodMasterSlice';
import useConfirmDialog from '../../hooks/useConfirmDialog';
import useValidationNotification from '../../hooks/useValidationNotification';

// Module Federation imports
const FormHeader = React.lazy(() => import("commonApp/FormHeader"));
const NotificationAlert = React.lazy(
  () => import("commonApp/NotificationAlert"),
);
const FormSection = React.lazy(() => import("commonApp/FormSection"));
const SelectField = React.lazy(() => import("commonApp/SelectField"));
const TextField = React.lazy(() => import("commonApp/TextField"));
// Try federated TextArea, fallback to the app's mock TextArea (pre-built JS) to avoid importing TS sources
const TextArea = React.lazy(() =>
  import("commonApp/TextArea")
);

const MfaConfiguration: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  // Detect if running in admin app context
  const isInAdminApp = window.location.pathname.includes(
    "/admin/settings-and-config",
  );

  // Local state
  const [loading, setLoading] = useState(false);
  const [formModified, setFormModified] = useState(false);
  const { confirmOpen, confirmMessage, openConfirm, handleConfirmYes, handleConfirmNo } = useConfirmDialog();
  const { validationNotification, showError, showSuccess, close } = useValidationNotification();
  
  // Track validation success state for Submit button (same as SSO config)
  const [isValidationSuccessful, setIsValidationSuccessful] = useState<boolean>(false);

  // Edit mode detection
  const locationState = location.state as { editMode?: boolean; methodId?: string; returnPath?: string } | null;
  const isEditMode = locationState?.editMode === true;
  const editMethodId = locationState?.methodId;
  const returnPath = locationState?.returnPath;

  // Loading state for edit data
  const [isLoadingEditData, setIsLoadingEditData] = useState(false);

  // Refs to store IDs for update operations in edit mode
  const twoFactorConfigIdRef = useRef<number | null>(null);
  const smsCredentialIdRef = useRef<number | null>(null);
  const emailCredentialIdRef = useRef<number | null>(null);
  const emailDetailsIdRef = useRef<number | null>(null);
  const authenticatorConfigIdRef = useRef<number | null>(null);

  // Ref to store initial form state for reset in edit mode
  interface InitialFormState {
    providerDetails: { authenticationMethod: string; smsGateway: string };
    settings: { retryLimit: string };
    twilio: { accountSid: string; authToken: string; phoneNumber: string };
    nexmo: { apiKey: string; apiSecret: string; brandName: string };
    email: { apiToken: string; fromEmail: string; subject: string; body: string };
    authenticator: { clientId: string; clientSecret: string; idpUrl: string; redirectUrl: string; tenantId: string; authProtocol: string; userEmail: string };
  }
  const initialFormStateRef = useRef<InitialFormState | null>(null);

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState<{
    fromEmail?: string;
    retryLimit?: string;
    phoneNumber?: string;
  }>({});

  const getBasePath = () => getBasePathFromPathname(window.location.pathname);

  const handleBack = () => {
    const basePath = getBasePath();
    // Check if returnPath is provided in location state (from View page or Authentication List)
    if (returnPath) {
      // Redirect to the specified return path (View page or Authentication List)
      navigate(returnPath, { replace: true });
    } else {
      // Default: redirect to Authentication List page
      navigate(`${basePath}/authentication`, { replace: true });
    }
  };

  // Fetch and populate edit data when in edit mode
  useEffect(() => {
    const fetchSmsInitial = async (existingConfig: any) => {
      const smsCredentials = await fetchSmsGatewayCredentialsFromApi();
      const smsCredential = smsCredentials?.[0] ?? null;
      let initialTwilio = { accountSid: "", authToken: "", phoneNumber: "" };
      let initialNexmo = { apiKey: "", apiSecret: "", brandName: "" };
      let initialProviderDetails = { authenticationMethod: existingConfig.authentication_method ?? "", smsGateway: "" };

      if (smsCredential) {
        if (smsCredential.id) smsCredentialIdRef.current = Number(smsCredential.id);
        initialProviderDetails.smsGateway = smsCredential.gateway_name ?? "";
        if (smsCredential.gateway_name === 'Twilio') {
          initialTwilio = {
            accountSid: smsCredential.account_sid ?? "",
            authToken: smsCredential.auth_token ?? "",
            phoneNumber: smsCredential.phone_number ?? ""
          };
          setProviderDetails(prev => ({ ...prev, smsGateway: 'Twilio' }));
          setTwilio(initialTwilio);
        } else if (smsCredential.gateway_name === 'Nexmo (Vonage API)') {
          initialNexmo = {
            apiKey: smsCredential.api_key ?? "",
            apiSecret: smsCredential.api_secret ?? "",
            brandName: smsCredential.brand_name ?? ""
          };
          setProviderDetails(prev => ({ ...prev, smsGateway: 'Nexmo (Vonage API)' }));
          setNexmo(initialNexmo);
        }
      }
      return { initialProviderDetails, initialTwilio, initialNexmo };
    };

    const fetchEmailInitial = async () => {
      const initialEmail = { apiToken: "", fromEmail: "", subject: "", body: "" };
      const emailCredentials = await fetchEmailGatewayCredentialsFromApi();
      const emailCredential = emailCredentials?.[0] ?? null;
      if (emailCredential) {
        if (emailCredential.id) emailCredentialIdRef.current = Number(emailCredential.id);
        initialEmail.apiToken = emailCredential.api_token ?? "";
        initialEmail.fromEmail = emailCredential.from_email ?? "";
      }
      const emailDetails = await fetchTwoFactorAuthEmailDetailsFromApi();
      const emailDetail = emailDetails?.[0] ?? null;
      if (emailDetail) {
        if (emailDetail.config_id) emailDetailsIdRef.current = Number(emailDetail.config_id);
        initialEmail.subject = emailDetail.email_subject ?? "";
        initialEmail.body = emailDetail.email_body ?? "";
      }
      setEmail(initialEmail);
      return initialEmail;
    };

    const fetchAuthenticatorInitial = async () => {
      const initialAuthenticator = { clientId: "", clientSecret: "", idpUrl: "", redirectUrl: "", tenantId: "", authProtocol: "", userEmail: "" };
      const authConfigs = await fetchAuthenticatorAppConfigsFromApi();
      const authConfig = authConfigs?.[0] ?? null;
      if (authConfig) {
        if (authConfig.config_id) authenticatorConfigIdRef.current = Number(authConfig.config_id);
        initialAuthenticator.clientId = authConfig.client_id ?? "";
        initialAuthenticator.clientSecret = authConfig.client_secret ?? "";
        initialAuthenticator.idpUrl = authConfig.idp_url ?? "";
        initialAuthenticator.redirectUrl = authConfig.redirect_url ?? "";
        initialAuthenticator.tenantId = authConfig.tenant_id ?? "";
        initialAuthenticator.authProtocol = authConfig.auth_protocol ?? "";
        initialAuthenticator.userEmail = authConfig.user_email ?? "";
        setAuthenticator(initialAuthenticator);
      }
      return initialAuthenticator;
    };

    const fetchAndPopulateEditData = async () => {
      if (!isEditMode || !editMethodId) return;
      setIsLoadingEditData(true);
      try {
        const configs = await fetchTwoFactorAuthConfigsFromApi();
        const existingConfig = configs.find((config: any) => config.authentication_method === editMethodId);
        if (!existingConfig) return;

        if (existingConfig.id) twoFactorConfigIdRef.current = Number(existingConfig.id);

        setProviderDetails({ authenticationMethod: existingConfig.authentication_method ?? "", smsGateway: "" });
        setSettings({ retryLimit: existingConfig.retry_limit?.toString() ?? "" });

        const initialSettings = { retryLimit: existingConfig.retry_limit?.toString() ?? "" };

        let initialProviderDetails = { authenticationMethod: existingConfig.authentication_method ?? "", smsGateway: "" };
        let initialTwilio = { accountSid: "", authToken: "", phoneNumber: "" };
        let initialNexmo = { apiKey: "", apiSecret: "", brandName: "" };
        let initialEmail = { apiToken: "", fromEmail: "", subject: "", body: "" };
        let initialAuthenticator = { clientId: "", clientSecret: "", idpUrl: "", redirectUrl: "", tenantId: "", authProtocol: "", userEmail: "" };

        if (existingConfig.authentication_method === 'SMS') {
          const result = await fetchSmsInitial(existingConfig);
          initialTwilio = result.initialTwilio;
          initialNexmo = result.initialNexmo;
          initialProviderDetails = result.initialProviderDetails;
        } else if (existingConfig.authentication_method === 'Email') {
          initialEmail = await fetchEmailInitial();
        } else if (existingConfig.authentication_method === 'Authenticator App') {
          initialAuthenticator = await fetchAuthenticatorInitial();
        }

        initialFormStateRef.current = {
          providerDetails: initialProviderDetails,
          settings: initialSettings,
          twilio: initialTwilio,
          nexmo: initialNexmo,
          email: initialEmail,
          authenticator: initialAuthenticator
        };
        // Ensure formModified is reset after loading initial edit data
        setFormModified(false);
      } catch (error) {
        console.error('Error fetching edit data:', error);
      } finally {
        setIsLoadingEditData(false);
      }
    };

    void fetchAndPopulateEditData();
  }, [isEditMode, editMethodId]);

  const handleReset = () => {
    if (formModified) {
      openConfirm('reset', 'Once clicked, it will revert all entered data. Do you want to continue?', () => resetFormState());
    } else {
      resetFormState();
    }
  };

  const handleCancel = () => {
    // If form modified, show confirm; otherwise go back
    if (formModified) {
      openConfirm('cancel', 'Once clicked, all newly entered data will be lost and the screen will be closed. Do you want to continue?', () => handleBack());
    } else {
      handleBack();
    }
  };

  // Validation helper function (same as SSO config)
  const validateForm = (): boolean => {
    // Check for client-side validation errors
    if (Object.keys(validationErrors).length > 0) {
      return false;
    }

    // Check if validation was successful
    if (!isValidationSuccessful) {
      return false;
    }

    // Check if SMS gateway is selected when SMS is the method
    if (providerDetails.authenticationMethod === 'SMS' && !providerDetails.smsGateway) {
      return false;
    }

    return true;
  };

  // Split save logic by method to reduce cognitive complexity
  const saveSms = async (twoFactorConfigData: TwoFactorAuthConfigFormData, twoFactorConfigOperation: 'n' | 'u') => {
    await saveTwoFactorAuthConfig(twoFactorConfigData, twoFactorConfigOperation);

    const existingSmsCredentials = await fetchSmsGatewayCredentialsFromApi();
    const existingSmsCredential = existingSmsCredentials?.[0] ?? null;

    const formData: SmsGatewayCredentialsFormData = { gateway_name: providerDetails.smsGateway ?? "" };
    if (providerDetails.smsGateway === 'Twilio') {
      formData.account_sid = twilio.accountSid;
      formData.auth_token = twilio.authToken;
      formData.phone_number = twilio.phoneNumber;
    } else if (providerDetails.smsGateway === 'Nexmo (Vonage API)') {
      formData.api_key = nexmo.apiKey;
      formData.api_secret = nexmo.apiSecret;
      formData.brand_name = nexmo.brandName;
    }

    let smsGatewayOperation: 'n' | 'u' = 'n';
    if (isEditMode && smsCredentialIdRef.current !== null) {
      smsGatewayOperation = 'u';
      formData.id = smsCredentialIdRef.current;
    } else if (existingSmsCredential?.id) {
      smsGatewayOperation = 'u';
      formData.id = Number(existingSmsCredential.id);
    }

    await saveSmsGatewayCredentials(formData, smsGatewayOperation);

    const authMethodMasterData: AuthenticationMethodMasterFormData = { method_name: 'SMS', is_active: true, is_enable: true };
    await saveAuthenticationMethodMaster(authMethodMasterData, 'u', true);
  };

  const saveAuthenticator = async (twoFactorConfigData: TwoFactorAuthConfigFormData, twoFactorConfigOperation: 'n' | 'u') => {
    const normalizedAuthProtocol = normalizeAuthProtocolForValidation(authenticator.authProtocol);

    const authMethodMasterData: AuthenticationMethodMasterFormData = { method_name: 'Authenticator App', is_active: true, is_enable: true };
    await saveAuthenticationMethodMaster(authMethodMasterData, 'u', true);

    const existingAuthConfigs = await fetchAuthenticatorAppConfigsFromApi();
    const existingAuthConfig = existingAuthConfigs?.[0] ?? null;

    const authenticatorAppConfigData: AuthenticatorAppConfigFormData = {
      provider_id: 1,
      client_id: authenticator.clientId,
      client_secret: authenticator.clientSecret,
      idp_url: authenticator.idpUrl,
      redirect_url: authenticator.redirectUrl,
      auth_protocol: normalizedAuthProtocol,
      user_email: authenticator.userEmail,
      tenant_id: authenticator.tenantId ?? undefined,
    };

    let authenticatorOperation: 'n' | 'u' = 'n';
    if (isEditMode && authenticatorConfigIdRef.current !== null) {
      authenticatorOperation = 'u';
      authenticatorAppConfigData.config_id = authenticatorConfigIdRef.current;
    } else if (existingAuthConfig?.config_id) {
      authenticatorOperation = 'u';
      authenticatorAppConfigData.config_id = Number(existingAuthConfig.config_id);
    }

    await saveAuthenticatorAppConfig(authenticatorAppConfigData, authenticatorOperation);
    await saveTwoFactorAuthConfig(twoFactorConfigData, twoFactorConfigOperation);
  };

  const saveEmail = async (twoFactorConfigData: TwoFactorAuthConfigFormData, twoFactorConfigOperation: 'n' | 'u') => {
    const authMethodMasterData: AuthenticationMethodMasterFormData = { method_name: 'Email', is_active: true, is_enable: true };
    await saveAuthenticationMethodMaster(authMethodMasterData, 'u', true);

    const existingEmailDetails = await fetchTwoFactorAuthEmailDetailsFromApi();
    const emailDetailsData: TwoFactorAuthEmailDetailsFormData = { email_subject: email.subject, email_body: email.body };

    let emailDetailsOperation: 'n' | 'u' = 'n';
    if (isEditMode && emailDetailsIdRef.current !== null) {
      emailDetailsOperation = 'u';
      emailDetailsData.config_id = emailDetailsIdRef.current;
    } else if (existingEmailDetails?.length) {
      emailDetailsOperation = 'u';
      emailDetailsData.config_id = Number(existingEmailDetails[0].config_id);
    }

    await saveTwoFactorAuthEmailDetails(emailDetailsData, emailDetailsOperation);

    const existingEmailCredentials = await fetchEmailGatewayCredentialsFromApi();
    const gatewayName = 'MailerSend';
    const existingEmailCredential = existingEmailCredentials.find(cred => cred.gateway_name === gatewayName);

    const emailGatewayData: EmailGatewayCredentialsFormData = { gateway_name: gatewayName, api_token: email.apiToken, from_email: email.fromEmail, is_active: true };

    let emailGatewayOperation: 'n' | 'u' = 'n';
    if (isEditMode && emailCredentialIdRef.current !== null) {
      emailGatewayOperation = 'u';
      emailGatewayData.id = emailCredentialIdRef.current;
    } else if (existingEmailCredential) {
      emailGatewayOperation = 'u';
      emailGatewayData.id = Number(existingEmailCredential.id);
    }

    await saveEmailGatewayCredentials(emailGatewayData, emailGatewayOperation);
    await saveTwoFactorAuthConfig(twoFactorConfigData, twoFactorConfigOperation);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const existingConfigs = await fetchTwoFactorAuthConfigsFromApi();
      const existingConfig = existingConfigs.find(config => config.authentication_method === providerDetails.authenticationMethod);

      let twoFactorConfigOperation: 'n' | 'u' = 'n';
      const twoFactorConfigData: TwoFactorAuthConfigFormData = {
        authentication_method: providerDetails.authenticationMethod,
        retry_limit: settings.retryLimit ?? undefined,
        otp_expiry_time: undefined,
      };

      if (isEditMode && twoFactorConfigIdRef.current !== null) {
        twoFactorConfigOperation = 'u';
        twoFactorConfigData.id = twoFactorConfigIdRef.current;
      } else if (existingConfig) {
        twoFactorConfigOperation = 'u';
        twoFactorConfigData.id = Number(existingConfig.id);
      }

      if (providerDetails.authenticationMethod === 'SMS') {
        await saveSms(twoFactorConfigData, twoFactorConfigOperation);
      } else if (providerDetails.authenticationMethod === 'Authenticator App') {
        await saveAuthenticator(twoFactorConfigData, twoFactorConfigOperation);
      } else if (providerDetails.authenticationMethod === 'Email') {
        await saveEmail(twoFactorConfigData, twoFactorConfigOperation);
      }

      try {
        await updateAuthenticationConfigurationIsConfigureForMfa();
      } catch (error) {
        console.error('Error updating authentication_configuration for MFA:', error);
      }
    } catch (e: any) {
      console.error('Error saving MFA configuration:', e);
      throw e;
    } finally {
      setLoading(false);
    }
  };

  // Enhanced save handler that validates before saving (same as SSO config)
  const handleSaveWithValidation = async () => {
    if (!validateForm()) {
      return;
    }
    try {
      await handleSave();
      // No notification alert - save happens silently
      setFormModified(false);
    } catch (error: any) {
      // Don't show error notification - errors will be handled by the calling component
      console.error('Error saving MFA configuration:', error);
      // Re-throw error so it can be handled upstream if needed
      throw error;
    }
  };

  // Form state
  const [providerDetails, setProviderDetails] = useState<{
    authenticationMethod: string;
    smsGateway?: string;
  }>({ authenticationMethod: "", smsGateway: "" });
  const [settings, setSettings] = useState<{ retryLimit: string }>({
    retryLimit: "",
  });

  const authenticationMethodOptions = ["SMS", "Email", "Authenticator App"];
  const smsGatewayOptions = ["Twilio", "Nexmo (Vonage API)"];

  const handleProviderChange = (field: string, value: any) => {
    // Don't manually set formModified - let useEffect handle it by comparing with initial state
    // Reset validation success state when form inputs change (same as SSO config)
    setIsValidationSuccessful(false);

    if (field === "authenticationMethod") {
      handleAuthenticationMethodChange(value);
      return;
    }

    if (field === "smsGateway") {
      handleSmsGatewayChange(value);
      return;
    }

    setProviderDetails((prev) => ({ ...prev, [field]: value }));
  };

  const handleAuthenticationMethodChange = (newMethod: string) => {
    // Clear temporary gateway storage when changing authentication method
    tempGatewayDataRef.current = {};
    // Clear SMS, Email, Twilio/Nexmo, Authenticator-specific values
    setProviderDetails((prev) => ({ ...prev, authenticationMethod: newMethod, smsGateway: "" }));
    setTwilio({ accountSid: "", authToken: "", phoneNumber: "" });
    setNexmo({ apiKey: "", apiSecret: "", brandName: "" });
    setEmail({ apiToken: "", fromEmail: "", subject: "", body: "" });
    setAuthenticator({ clientId: "", clientSecret: "", idpUrl: "", redirectUrl: "", tenantId: "", authProtocol: "", userEmail: "" });
    setSettings({ retryLimit: "" });
  };

  // Helper to handle SMS Gateway-specific logic
  const handleSmsGatewayData = (gateway: string, data: { accountSid?: string; authToken?: string; phoneNumber?: string; apiKey?: string; apiSecret?: string; brandName?: string }) => {
    if (gateway === "Twilio") {
      return {
        twilio: {
          accountSid: data.accountSid ?? "",
          authToken: data.authToken ?? "",
          phoneNumber: data.phoneNumber ?? "",
        },
        nexmo: { apiKey: "", apiSecret: "", brandName: "" },
      };
    } else if (gateway === "Nexmo (Vonage API)") {
      return {
        nexmo: {
          apiKey: data.apiKey ?? "",
          apiSecret: data.apiSecret ?? "",
          brandName: data.brandName ?? "",
        },
        twilio: { accountSid: "", authToken: "", phoneNumber: "" },
      };
    }
    return { twilio: { accountSid: "", authToken: "", phoneNumber: "" }, nexmo: { apiKey: "", apiSecret: "", brandName: "" } };
  };

  // Updated handleSmsGatewayChange
  const handleSmsGatewayChange = (newGateway: string) => {
    const currentGateway = providerDetails.smsGateway;

    if (currentGateway) {
      tempGatewayDataRef.current[currentGateway] = {
        ...handleSmsGatewayData(currentGateway, { ...twilio, ...nexmo }),
        settings: { retryLimit: settings.retryLimit },
      };
    }

    setProviderDetails((prev) => ({ ...prev, smsGateway: newGateway }));

    const storedData = tempGatewayDataRef.current[newGateway];
    if (storedData) {
      const { twilio: storedTwilio, nexmo: storedNexmo } = storedData;
      setTwilio(storedTwilio || { accountSid: "", authToken: "", phoneNumber: "" });
      setNexmo(storedNexmo || { apiKey: "", apiSecret: "", brandName: "" });
      setSettings(storedData.settings || { retryLimit: "" });
    } else {
      const { twilio: clearedTwilio, nexmo: clearedNexmo } = handleSmsGatewayData(newGateway, {});
      setTwilio(clearedTwilio);
      setNexmo(clearedNexmo);
      setSettings({ retryLimit: "" });
    }
  };

  const handleSettingsChange = (field: string, value: any) => {
    // Don't manually set formModified - let useEffect handle it by comparing with initial state
    // Reset validation success state when form inputs change (same as SSO config)
    setIsValidationSuccessful(false);
    setSettings((prev) => ({ ...prev, [field]: value }));
    // Clear validation error when user starts typing
    if (field === 'retryLimit' && validationErrors.retryLimit) {
      setValidationErrors(prev => ({ ...prev, retryLimit: undefined }));
    }
  };

  // Twilio specific state
  const [twilio, setTwilio] = useState<{
    accountSid: string;
    authToken: string;
    phoneNumber: string;
  }>({ accountSid: "", authToken: "", phoneNumber: "" });
  // Nexmo specific state
  const [nexmo, setNexmo] = useState<{
    apiKey: string;
    apiSecret: string;
    brandName: string;
  }>({ apiKey: "", apiSecret: "", brandName: "" });
  // Email specific state
  const [email, setEmail] = useState<{
    apiToken: string;
    fromEmail: string;
    subject: string;
    body: string;
  }>({ apiToken: "", fromEmail: "", subject: "", body: "" });

  // Authenticator App specific state
  const [authenticator, setAuthenticator] = useState<{
    clientId: string;
    clientSecret: string;
    idpUrl: string;
    redirectUrl: string;
    tenantId: string;
    authProtocol: string;
    userEmail: string;
  }>({
    clientId: "",
    clientSecret: "",
    idpUrl: "",
    redirectUrl: "",
    tenantId: "",
    authProtocol: "",
    userEmail: "",
  });

  // Temporary storage for gateway-specific data when switching gateways
  const tempGatewayDataRef = useRef<{
    [gateway: string]: {
      twilio?: { accountSid: string; authToken: string; phoneNumber: string };
      nexmo?: { apiKey: string; apiSecret: string; brandName: string };
      settings?: { retryLimit: string };
    };
  }>({});

  const handleEmailChange = (field: string, value: any) => {
    // Don't manually set formModified - let useEffect handle it by comparing with initial state
    // Reset validation success state when form inputs change (same as SSO config)
    setIsValidationSuccessful(false);
    setEmail((prev) => ({ ...prev, [field]: value }));
    // Clear validation error when user starts typing
    if (field === 'fromEmail' && validationErrors.fromEmail) {
      setValidationErrors(prev => ({ ...prev, fromEmail: undefined }));
    }
  };

  const handleTwilioChange = (field: string, value: any) => {
    // Don't manually set formModified - let useEffect handle it by comparing with initial state
    // Reset validation success state when form inputs change (same as SSO config)
    setIsValidationSuccessful(false);
    setTwilio((prev) => ({ ...prev, [field]: value }));
    // Clear validation error when user starts typing
    if (field === 'phoneNumber' && validationErrors.phoneNumber) {
      setValidationErrors(prev => ({ ...prev, phoneNumber: undefined }));
    }
  };

  const handleNexmoChange = (field: string, value: any) => {
    // Don't manually set formModified - let useEffect handle it by comparing with initial state
    // Reset validation success state when form inputs change (same as SSO config)
    setIsValidationSuccessful(false);
    setNexmo((prev) => ({ ...prev, [field]: value }));
  };

  const handleAuthenticatorChange = (field: string, value: any) => {
    // Don't manually set formModified - let useEffect handle it by comparing with initial state
    // Reset validation success state when form inputs change (same as SSO config)
    setIsValidationSuccessful(false);
    setAuthenticator((prev) => ({ ...prev, [field]: value }));
  };

  // Helper function to deep compare simple form state objects
  const deepEqual = (obj1: any, obj2: any): boolean => {
    if (obj1 === obj2) return true;
    if (obj1 == null || obj2 == null) return false;
    if (typeof obj1 !== 'object' || typeof obj2 !== 'object') return false;
    try {
      return JSON.stringify(obj1) === JSON.stringify(obj2);
    } catch (e) {
      return false;
    }
  };

  // Track form modification by comparing current state with initial state
  // This must be after all state declarations
  useEffect(() => {
    // Compute an initial state to compare against for both create and edit flows
    const currentState: InitialFormState = {
      providerDetails: {
        authenticationMethod: providerDetails.authenticationMethod ?? "",
        smsGateway: providerDetails.smsGateway ?? ""
      },
      settings: { ...settings },
      twilio: { ...twilio },
      nexmo: { ...nexmo },
      email: { ...email },
      authenticator: { ...authenticator }
    };

    const defaultInitialState: InitialFormState = {
      providerDetails: { authenticationMethod: "", smsGateway: "" },
      settings: { retryLimit: "" },
      twilio: { accountSid: "", authToken: "", phoneNumber: "" },
      nexmo: { apiKey: "", apiSecret: "", brandName: "" },
      email: { apiToken: "", fromEmail: "", subject: "", body: "" },
      authenticator: { clientId: "", clientSecret: "", idpUrl: "", redirectUrl: "", tenantId: "", authProtocol: "", userEmail: "" }
    };

    const initialState = initialFormStateRef.current ?? defaultInitialState;
    const isModified = !deepEqual(currentState, initialState);
    setFormModified(isModified);
  }, [isEditMode, providerDetails, settings, twilio, nexmo, email, authenticator]);

  // Submit handler - saves configuration and updates Redux state (same as SSO config)
  const handleSubmit = async () => {
    if (!validateForm()) {
      return;
    }
    try {
      await handleSave();
      // Update Redux state to change Configure button to View
      dispatch(setHasConfigs(true));
      // Refresh authentication method masters to update hasActiveMethod state
      // @ts-ignore
      dispatch(fetchAuthenticationMethodMasters());
      setFormModified(false);
      // Navigate back after successful submit (no notification alert)
        handleBack();
    } catch (error: any) {
      // Don't show error notification - errors will be handled by the calling component
      console.error('Error saving MFA configuration:', error);
      // Re-throw error so it can be handled upstream if needed
      throw error;
    }
  };

  // Confirm handlers are provided by useConfirmDialog() hook (handleConfirmYes, handleConfirmNo)

  

  // Validation button styles (use shared helpers)

  // Determine whether Validate should be enabled based on selected method
  const isSmsValidateEnabled = () => {
    if (!providerDetails.smsGateway) return false;
    if (providerDetails.smsGateway === 'Twilio') {
      return !!(twilio.accountSid && twilio.authToken && twilio.phoneNumber);
    }
    if (providerDetails.smsGateway === 'Nexmo (Vonage API)') {
      return !!(nexmo.apiKey && nexmo.apiSecret && nexmo.brandName);
    }
    return false;
  };

  const isEmailValidateEnabled = () => !!(email.apiToken && email.fromEmail && email.subject && email.body);

  const isAuthenticatorValidateEnabled = () => !!(
    authenticator.clientId &&
    authenticator.clientSecret &&
    authenticator.idpUrl &&
    authenticator.redirectUrl &&
    authenticator.tenantId &&
    authenticator.authProtocol &&
    authenticator.userEmail
  );

  const isValidateEnabled = useMemo(() => {
    const method = providerDetails.authenticationMethod;
    const settingsValid = method !== 'Authenticator App' ? !!settings.retryLimit : true;
    if (method === 'SMS') return isSmsValidateEnabled() && settingsValid;
    if (method === 'Email') return isEmailValidateEnabled() && settingsValid;
    if (method === 'Authenticator App') return isAuthenticatorValidateEnabled();
    return false;
  }, [providerDetails, twilio, nexmo, email, authenticator, settings]);

  // If in edit mode require that form is modified to enable Validate
  const effectiveValidateEnabled = useMemo(() => {
    if (isEditMode) return Boolean(formModified) && Boolean(isValidateEnabled);
    return Boolean(isValidateEnabled);
  }, [isEditMode, formModified, isValidateEnabled]);

  const validateUrl = (value: string) => {
    if (!value.trim()) return false;
    // Capture hostname (first group after protocol) using optional chaining on exec result
    const hostMatch = /^https?:\/\/([^/\s]+)/i.exec(value);
    return !!hostMatch?.[1];
  };

  // Externalized validators to reduce cognitive complexity of handleValidate
  const runSmsValidation = async () => {
    if (!providerDetails.smsGateway) {
      handleValidationError('Please select an SMS Gateway before validating.');
      return;
    }

    try {
      if (providerDetails.smsGateway === 'Twilio') {
        const request = { accountSid: twilio.accountSid, authToken: twilio.authToken, phoneNumber: twilio.phoneNumber };
        const response = await validateTwilioCredentials(request);
        if (response?.success === true) handleValidationSuccess('Two-Factor Authentication via SMS has been successfully validated.');
        else handleValidationError('Two-Factor Authentication via SMS validation failed. Please check all entered values and try again.');
        return;
      }

      if (providerDetails.smsGateway === 'Nexmo (Vonage API)') {
        const request = { apiKey: nexmo.apiKey, apiSecret: nexmo.apiSecret, brandName: nexmo.brandName };
        const response = await validateNexmoCredentials(request);
        if (response?.success === true) handleValidationSuccess('Two-Factor Authentication via SMS has been successfully validated.');
        else handleValidationError('Two-Factor Authentication via SMS validation failed. Please check all entered values and try again.');
        return;
      }

      handleValidationError(`Unknown SMS Gateway: ${providerDetails.smsGateway}. Please select Twilio or Nexmo.`);
    } catch (error: any) {
      console.error('SMS validation API error caught:', error);
      handleValidationError(error?.message ?? 'An error occurred while validating SMS credentials.');
    }
  };

  const runAuthenticatorValidation = async () => {
    if (!validateUrl(authenticator.idpUrl) || !validateUrl(authenticator.redirectUrl)) {
      handleValidationError('Validation failed. Check IDP or Redirect URL format.');
      return;
    }
    if (!validateEmail(authenticator.userEmail)) {
      handleValidationError('Validation failed. Check User Email format.');
      return;
    }
    try {
      const normalizedAuthProtocol = normalizeAuthProtocolForValidation(authenticator.authProtocol);
      const request = { providerId: 1, clientId: authenticator.clientId, clientSecret: authenticator.clientSecret, idpUrl: authenticator.idpUrl, redirectUrl: authenticator.redirectUrl, authProtocol: normalizedAuthProtocol, userEmail: authenticator.userEmail };
      const response = await validateAuthenticatorAppCredentials(request);
      if (response?.success === true) handleValidationSuccess('Two-Factor Authentication via Authenticator App has been successfully validated.');
      else handleValidationError('Two-Factor Authentication via Authenticator App validation failed. Please check all entered values and try again.');
    } catch (error: any) {
      console.error('Authenticator App validation API error caught:', error);
      handleValidationError('Two-Factor Authentication via Authenticator App validation failed. Please check all entered values and try again.');
    }
  };

  const runEmailValidation = async () => {
    if (!validateEmail(email.fromEmail)) {
      handleValidationError('Validation failed. Check From Email format.');
      return;
    }
    try {
      const request = { apiToken: email.apiToken, fromEmail: email.fromEmail };
      const response = await validateEmailCredentials(request);
      if (response?.success === true) handleValidationSuccess('Two-Factor Authentication via Email has been successfully validated.');
      else handleValidationError('Two-Factor Authentication via Email validation failed. Please check all entered values and try again.');
    } catch (error: any) {
      console.error('Email validation API error caught:', error);
      handleValidationError('Two-Factor Authentication via Email validation failed. Please check all entered values and try again.');
    }
  };

  const resetFormState = () => {
    tempGatewayDataRef.current = {};
    if (isEditMode && initialFormStateRef.current) {
      const initialState = initialFormStateRef.current;
      setProviderDetails(initialState.providerDetails);
      setSettings(initialState.settings);
      setTwilio(initialState.twilio);
      setNexmo(initialState.nexmo);
      setEmail(initialState.email);
      setAuthenticator(initialState.authenticator);
    } else {
      setProviderDetails({ authenticationMethod: "", smsGateway: "" });
      setSettings({ retryLimit: "" });
      setTwilio({ accountSid: "", authToken: "", phoneNumber: "" });
      setNexmo({ apiKey: "", apiSecret: "", brandName: "" });
      setEmail({ apiToken: "", fromEmail: "", subject: "", body: "" });
      setAuthenticator({ clientId: "", clientSecret: "", idpUrl: "", redirectUrl: "", tenantId: "", authProtocol: "", userEmail: "" });
    }
    setFormModified(false);
    setIsValidationSuccessful(false);
    setValidationErrors({});
  };

  // Perform client-side validation checks and return an errors object
  const performClientSideValidation = () => {
    const errors: { fromEmail?: string; retryLimit?: string; phoneNumber?: string } = {};

    if (providerDetails.authenticationMethod === 'Email' && email.fromEmail && !validateEmail(email.fromEmail)) {
      errors.fromEmail = EMAIL_INVALID;
    }

    if (settings.retryLimit && !validateRetryLimit(settings.retryLimit)) {
      errors.retryLimit = 'Retry Limit must be a positive integer';
    }

    if (providerDetails.authenticationMethod === 'SMS' && providerDetails.smsGateway === 'Twilio' && twilio.phoneNumber) {
      if (!validatePhoneNumber(twilio.phoneNumber)) {
        errors.phoneNumber = PHONE_NUMBER_NUMERIC;
      } else if (!validatePhoneNumberLength(twilio.phoneNumber)) {
        errors.phoneNumber = PHONE_NUMBER_LENGTH;
      }
    }

    return errors;
  };

  // Route to the correct validator based on selected method
  const routeToValidator = async () => {
    if (providerDetails.authenticationMethod === 'SMS') return await runSmsValidation();
    if (providerDetails.authenticationMethod === 'Authenticator App') return await runAuthenticatorValidation();
    if (providerDetails.authenticationMethod === 'Email') return await runEmailValidation();
    return undefined;
  };

  // Handle validation success (same as SSO config)
  const handleValidationSuccess = (message: string) => {
    showSuccess(message);
    // Enable Submit button after successful validation (same as SSO config)
    setIsValidationSuccessful(true);
  };

  // Handle validation error (same as SSO config)
  const handleValidationError = (message: string) => {
    showError(message);
  };

  const handleValidate = async () => {
    if (!isValidateEnabled) return;

    console.log('Starting MFA validation...', {
      authenticationMethod: providerDetails.authenticationMethod,
      smsGateway: providerDetails.smsGateway,
    });

    const errors = performClientSideValidation();
    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      return;
    }

    setValidationErrors({});

    await routeToValidator();
  };


  return (
    <Box
      sx={{
        ...ssoConfigurationStyles.container,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        height: "100%",
        width: "100%",
        ...(isInAdminApp && { position: "relative", maxHeight: "100%" }),
      }}
    >
      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 1000,
          backgroundColor: "#fff",
          boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
          width: "100%",
          height: "40px",
          minHeight: "40px",
          flexShrink: 0,
          borderBottom: "1px solid #e0e0e0",
        }}
      >
        <FormHeader
          title="Setup Two-Factor Authentication"
          isEditMode={isEditMode}
          onBack={handleBack}
          onReset={handleReset}
          onCancel={handleCancel}
          onSave={() => { void handleSaveWithValidation(); }}
          onNext={handleSubmit}
          showBackButton={true}
          showResetButton={true}
          showCancelButton={true}
          showSaveButton={true}
          showNextButton={true}
          isSaveLoading={loading || isLoadingEditData}
          isNextDisabled={!isValidationSuccessful || loading || isLoadingEditData}
          isSaveDisabled={true}
          useSubmitIcon={true}
          submitButtonText="Submit"
          isFormModified={formModified}
        />
      </Box>

      <Box
        sx={{
          ...ssoConfigurationStyles.scrollableContent,
          flex: "1 1 auto",
          overflowY: "auto",
          overflowX: "hidden",
          height: "calc(100% - 40px)",
        }}
      >
        <Container
          maxWidth="xl"
          sx={{
            py: { xs: 1.5, sm: 1.5, md: 1.5 },
            px: { xs: 1.5, sm: 1.5, md: 1.5 },
          }}
        >
          <Box sx={ssoConfigurationStyles.entityFormContainer}>
            <Suspense fallback={null}>
              <FormSection>
                <Box sx={{ gap: 1.5, mb: 0 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                    <FormSection title="Provider Details" marginBottom={0} />
                    <ValidateButton
                      onClick={handleValidate}
                      disabled={!effectiveValidateEnabled}
                      icon={<Security size={18} style={{ color: '#D0F0FF' }} />}
                      text="Validate"
                      styleOptions={{}}
                    />
                  </Box>
                  <Box sx={ssoConfigurationStyles.formRow}>
                  <Box sx={ssoConfigurationStyles.formField}>
                    <FieldWithHelpIcon tooltipText="Select the preferred method (e.g., SMS etc) for verifying user identity during login.">
                      <SelectField
                        label="Authentication Method"
                        value={providerDetails.authenticationMethod}
                        onChange={(value: any) =>
                          handleProviderChange("authenticationMethod", value)
                        }
                        options={authenticationMethodOptions}
                        placeholder="Select Authentication Method"
                        required
                        disabled={isEditMode || isLoadingEditData}
                        error={false}
                        errorMessage={""}
                      />
                    </FieldWithHelpIcon>
                  </Box>

                  {/* Conditionally show SMS Gateway dropdown beside Authentication Method when SMS is selected */}
                  {providerDetails.authenticationMethod === "SMS" && (
                    <Box sx={ssoConfigurationStyles.formField}>
                      <FieldWithHelpIcon tooltipText="Choose the SMS gateway provider (e.g., Twilio, Nexmo) for sending authentication codes.">
                        <SelectField
                          label="SMS Gateway"
                          value={providerDetails.smsGateway}
                          onChange={(value: any) =>
                            handleProviderChange("smsGateway", value)
                          }
                          options={smsGatewayOptions}
                          placeholder="Select SMS Gateway"
                          required
                          error={false}
                          errorMessage={""}
                        />
                      </FieldWithHelpIcon>
                    </Box>
                  )}

                  {/* Conditionally show API Token field beside Authentication Method when Email is selected */}
                  {providerDetails.authenticationMethod === "Email" && (
                    <Box sx={ssoConfigurationStyles.formField}>
                      <FieldWithHelpIcon tooltipText="Enter the API token for the email service provider to send OTP emails.">
                        <TextField
                          label="API Token"
                          required
                          value={email.apiToken}
                          onChange={(value: any) =>
                            handleEmailChange("apiToken", value)
                          }
                          error={false}
                          errorMessage={""}
                          placeholder="Enter API Token"
                        />
                      </FieldWithHelpIcon>
                    </Box>
                  )}

                  {/* When Authenticator App selected, render its fields inline so they flow in the grid */}
                  {providerDetails.authenticationMethod === "Authenticator App" && (
                    <>
                      <Box sx={ssoConfigurationStyles.formField}>
                        <FieldWithHelpIcon tooltipText="Enter the Client ID generated when you registered the application in Microsoft Azure AD.">
                          <TextField
                            label="Client ID"
                            required
                            value={authenticator.clientId}
                            onChange={(value: any) =>
                              handleAuthenticatorChange("clientId", value)
                            }
                            error={false}
                            errorMessage={""}
                            placeholder="Enter Client ID"
                          />
                        </FieldWithHelpIcon>
                      </Box>
                      <Box sx={ssoConfigurationStyles.formField}>
                        <FieldWithHelpIcon tooltipText="Enter the Client Secret associated with your registered application in Microsoft Azure AD.">
                          <TextField
                            label="Client Secret"
                            required
                            value={authenticator.clientSecret}
                            onChange={(value: any) =>
                              handleAuthenticatorChange("clientSecret", value)
                            }
                            error={false}
                            errorMessage={""}
                            placeholder="Enter Client Secret"
                          />
                        </FieldWithHelpIcon>
                      </Box>
                      <Box sx={ssoConfigurationStyles.formField}>
                        <FieldWithHelpIcon tooltipText="Enter the Identity Provider (IdP) login URL provided by Microsoft.">
                          <TextField
                            label="Idp URL"
                            required
                            value={authenticator.idpUrl}
                            onChange={(value: any) =>
                              handleAuthenticatorChange("idpUrl", value)
                            }
                            error={false}
                            errorMessage={""}
                            placeholder="Enter Idp URL"
                          />
                        </FieldWithHelpIcon>
                      </Box>
                      <Box sx={ssoConfigurationStyles.formField}>
                        <FieldWithHelpIcon tooltipText="Enter the Redirect URL configured in Google Cloud Console.">
                          <TextField
                            label="Redirect URL"
                            required
                            value={authenticator.redirectUrl}
                            onChange={(value: any) =>
                              handleAuthenticatorChange("redirectUrl", value)
                            }
                            error={false}
                            errorMessage={""}
                            placeholder="Enter Redirect URL"
                          />
                        </FieldWithHelpIcon>
                      </Box>
                      <Box sx={ssoConfigurationStyles.formField}>
                        <FieldWithHelpIcon tooltipText="Enter the unique Tenant ID assigned to your organization by Microsoft Azure AD.s">
                          <TextField
                            label="Tenant ID"
                            required
                            value={authenticator.tenantId}
                            onChange={(value: any) =>
                              handleAuthenticatorChange("tenantId", value)
                            }
                            error={false}
                            errorMessage={""}
                            placeholder="Enter Tenant Id"
                          />
                        </FieldWithHelpIcon>
                      </Box>
                      <Box sx={ssoConfigurationStyles.formField}>
                        <FieldWithHelpIcon tooltipText="Enter Auth Protocol ">
                          <TextField
                            label="Auth Protocol"
                            required
                            value={authenticator.authProtocol}
                            onChange={(value: any) =>
                              handleAuthenticatorChange("authProtocol", value)
                            }
                            error={false}
                            errorMessage={""}
                            placeholder="Enter Auth Protocol"
                          />
                        </FieldWithHelpIcon>
                      </Box>
                      <Box sx={ssoConfigurationStyles.formField}>
                        <FieldWithHelpIcon tooltipText="Enter User Email">
                          <TextField
                            label="UserEmail"
                            required
                            value={authenticator.userEmail}
                            onChange={(value: any) =>
                              handleAuthenticatorChange("userEmail", value)
                            }
                            error={false}
                            errorMessage={""}
                            placeholder="Enter User Email"
                          />
                        </FieldWithHelpIcon>
                      </Box>
                    </>
                  )}
                  </Box>
                </Box>

                {/* Show Twilio or Nexmo specific fields below when SMS selected */}
                {providerDetails.authenticationMethod === "SMS" &&
                  providerDetails.smsGateway === "Twilio" && (
                    <Box sx={{ mt: 1 }}>
                      <Box sx={ssoConfigurationStyles.formRow}>
                        <Box sx={ssoConfigurationStyles.formField}>
                          <FieldWithHelpIcon tooltipText="Enter the Twilio Account SID used to authenticate API requests.">
                            <TextField
                              label="Account SID"
                              required
                              value={twilio.accountSid}
                              onChange={(value: any) =>
                                handleTwilioChange("accountSid", value)
                              }
                              error={false}
                              errorMessage={""}
                              placeholder="Enter Account SID"
                            />
                          </FieldWithHelpIcon>
                        </Box>
                        <Box sx={ssoConfigurationStyles.formField}>
                          <FieldWithHelpIcon tooltipText="Enter the Twilio Auth Token for secure API communication.">
                            <TextField
                              label="Auth Token"
                              required
                              value={twilio.authToken}
                              onChange={(value: any) =>
                                handleTwilioChange("authToken", value)
                              }
                              error={false}
                              errorMessage={""}
                              placeholder="Enter Auth Token"
                            />
                          </FieldWithHelpIcon>
                        </Box>
                        <Box sx={ssoConfigurationStyles.formField}>
                          <FieldWithHelpIcon tooltipText="Enter the Twilio-registered phone number that will send authentication codes.">
                            <TextField
                              label="Phone Number"
                              required
                              value={twilio.phoneNumber}
                              onChange={(value: any) =>
                                handleTwilioChange("phoneNumber", value)
                              }
                              error={!!validationErrors.phoneNumber}
                              errorMessage={validationErrors.phoneNumber ?? ""}
                              placeholder="Enter Phone Number"
                            />
                          </FieldWithHelpIcon>
                        </Box>
                      </Box>
                    </Box>
                  )}

                {providerDetails.authenticationMethod === "SMS" &&
                  providerDetails.smsGateway === "Nexmo (Vonage API)" && (
                    <Box sx={{ mt: 1 }}>
                      <Box sx={ssoConfigurationStyles.formRow}>
                        <Box sx={ssoConfigurationStyles.formField}>
                          <FieldWithHelpIcon tooltipText="Enter the Nexmo (Vonage) API Key for authentication.">
                            <TextField
                              label="API Key"
                              required
                              value={nexmo.apiKey}
                              onChange={(value: any) =>
                                handleNexmoChange("apiKey", value)
                              }
                              error={false}
                              errorMessage={""}
                              placeholder="Enter API Key"
                            />
                          </FieldWithHelpIcon>
                        </Box>
                        <Box sx={ssoConfigurationStyles.formField}>
                          <FieldWithHelpIcon tooltipText="Enter the Nexmo API Secret for secure communication.">
                            <TextField
                              label="API Secret"
                              required
                              value={nexmo.apiSecret}
                              onChange={(value: any) =>
                                handleNexmoChange("apiSecret", value)
                              }
                              error={false}
                              errorMessage={""}
                                placeholder="Enter API Secret"
                                // Allow users on mobile to copy/paste the API Secret even when readonly/disabled styles apply
                                allowCopyPasteOnMobile={true}
                            />
                          </FieldWithHelpIcon>
                        </Box>
                        <Box sx={ssoConfigurationStyles.formField}>
                          <FieldWithHelpIcon tooltipText="Enter the brand name to display in SMS messages for user recognition.">
                            <TextField
                              label="Brand Name"
                              required
                              value={nexmo.brandName}
                              onChange={(value: any) =>
                                handleNexmoChange("brandName", value)
                              }
                              error={false}
                              errorMessage={""}
                              placeholder="Enter Brand Name"
                            />
                          </FieldWithHelpIcon>
                        </Box>
                      </Box>
                    </Box>
                  )}

                
              </FormSection>

              {providerDetails.authenticationMethod !== "Authenticator App" && (
                <FormSection title="Settings">
                <Box sx={ssoConfigurationStyles.formRow}>
                  <Box sx={ssoConfigurationStyles.formField}>
                      <FieldWithHelpIcon tooltipText="Specify the maximum number of OTP resend attempts allowed for the user.">
                      <TextField
                        label="Retry Limit"
                        required
                        value={settings.retryLimit}
                        onChange={(value: any) =>
                          handleSettingsChange("retryLimit", value)
                        }
                        error={!!validationErrors.retryLimit}
                        errorMessage={validationErrors.retryLimit ?? ""}
                        placeholder="Enter Retry Limit"
                        type="text"
                        inputMode="numeric"
                        pattern="\\d*"
                      />
                    </FieldWithHelpIcon>
                  </Box>
                  {/* Show From Email field if Email is selected */}
                  {providerDetails.authenticationMethod === "Email" && (
                    <Box sx={ssoConfigurationStyles.formField}>
                      <FieldWithHelpIcon tooltipText="Enter the sender email address that will appear in OTP emails.">
                            <TextField
                              label="From Email"
                              required
                              value={email.fromEmail}
                              onChange={(value: any) =>
                                handleEmailChange("fromEmail", value)
                              }
                              error={!!validationErrors.fromEmail}
                              errorMessage={validationErrors.fromEmail ?? ""}
                              placeholder="Enter From Email"
                              type="email"
                            />
                      </FieldWithHelpIcon>
                    </Box>
                  )}
                </Box>
                 </FormSection>
                )}

              {/* Email Customization section for Email method */}
              {providerDetails.authenticationMethod === "Email" && (
                <FormSection title="Email Customization">
                  <Box sx={ssoConfigurationStyles.formRow}>
                    <Box sx={ssoConfigurationStyles.formField}>
                      <FieldWithHelpIcon tooltipText="Enter the subject line for the OTP email sent to users.">
                        <TextField
                          label="Email Subject"
                          required
                          value={email.subject}
                          onChange={(value: any) =>
                            handleEmailChange("subject", value)
                          }
                          error={false}
                          errorMessage={""}
                          placeholder="Enter Email Subject"
                        />
                      </FieldWithHelpIcon>
                    </Box>
                    <Box sx={{ ...ssoConfigurationStyles.formField, gridColumn: 'span 2' }}>
                      <FieldWithHelpIcon tooltipText="Enter the body content for the OTP email, including placeholders for dynamic values">
                        <TextArea
                          label="Email Body"
                          required
                          value={email.body}
                          onChange={(value: any) =>
                            handleEmailChange("body", value)
                          }
                          error={false}
                          errorMessage={""}
                          placeholder="Enter Email Body"
                          minRows={4}
                          maxRows={10}
                          height={'300px'}
                        />
                      </FieldWithHelpIcon>
                    </Box>
                  </Box>
                </FormSection>
              )}
            </Suspense>
          </Box>
        </Container>
      </Box>

      <Suspense fallback={null}>
        <NotificationAlert
          open={confirmOpen}
          variant="warning"
          title="Warning – Action Required"
          message={confirmMessage}
          onClose={handleConfirmNo}
          actions={[
            { label: "No", onClick: handleConfirmNo, emphasis: "secondary" },
            { label: "Yes", onClick: handleConfirmYes, emphasis: "primary" },
          ]}
        />
      </Suspense>

      <Suspense fallback={null}>
        <NotificationAlert
          open={validationNotification.open}
          variant={validationNotification.variant}
          title={validationNotification.variant === 'success' ? 'Success Notification' : 'Failure'}
          message={validationNotification.message}
          onClose={() => close()}
          autoHideDuration={validationNotification.variant === 'success' ? 5000 : undefined}
        />
      </Suspense>
    </Box>
  );
};

// Helper: predicate to identify MFA-like authentication configuration
const isMfaAuthenticationConfig = (config: any): boolean => {
  const normalizedType = config?.AuthenticationType?.toLowerCase()?.trim();
  if (!normalizedType) return false;
  return ['multi factor', 'mfa', 'two factor'].some((s) => normalizedType.includes(s));
};

// Helper: update the authentication configuration flag for MFA (extracted to reduce nesting)
const updateAuthenticationConfigurationIsConfigureForMfa = async () => {
  const { fetchAuthenticationConfigurationsFromApi } = await import('../../services/authenticationConfigurationFetchService');
  const { updateAuthenticationConfigurationIsConfigure } = await import('../../services/authenticationConfigurationSaveService');
  const authConfigs = await fetchAuthenticationConfigurationsFromApi();
  const mfaConfig = authConfigs.find(isMfaAuthenticationConfig);
  if (mfaConfig?.AuthenticationType) {
    await updateAuthenticationConfigurationIsConfigure(mfaConfig.AuthenticationType, true);
  }
};

export default MfaConfiguration;
