import { useState, useCallback, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchSsoProviders } from '../store/Reducers/ssoProviderSlice';
import { getBasePathFromPathname } from '../pages/settingsAndConfig/setupHelpers';
import type { RootState } from '../store/configureStore';

interface SsoFormData {
  provider_id?: string;
  auth_protocol?: 'SAML 2.0' | 'OAuth 2.0';
  client_id?: string;
  client_secret?: string;
  idp_url?: string;
  redirect_url?: string;
  tenant_id?: string;
  certificate?: string;
  addAnother?: boolean;
}

interface ValidationErrors {
  provider_id?: string;
  auth_protocol?: string;
  client_id?: string;
  client_secret?: string;
  idp_url?: string;
  redirect_url?: string;
  tenant_id?: string;
  certificate?: string;
}

export const useSsoForm = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  
  // Get SSO providers from Redux store
  const { providers, loading: providersLoading, initialFetchAttempted } = useSelector((state: RootState) => state.ssoProvider);
  
  // Detect edit mode from location state
  const locationState = location.state as { editMode?: boolean; providerId?: string } | null;
  const isEditMode = locationState?.editMode === true;
  const editProviderId = locationState?.providerId;
  
  const [formData, setFormData] = useState<SsoFormData>({
    auth_protocol: 'SAML 2.0', // Initialize with SAML 2.0 as default
  });
  const [validationErrors, setValidationErrors] = useState<ValidationErrors>({});
  const [loading, setLoading] = useState<boolean>(false);
  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [confirmType, setConfirmType] = useState<'reset' | 'cancel' | null>(null);
  const [confirmMessage, setConfirmMessage] = useState<string>('');
  const [isFormModified, setIsFormModified] = useState<boolean>(false);
  const [isValidationSuccessful, setIsValidationSuccessful] = useState<boolean>(false);
  // Keep the value name but avoid an unused-variable error by using a no-op reference.
  // This preserves runtime behavior (no-op) while satisfying the compiler.
  // Avoid unused variable lint while keeping runtime behavior unchanged.
  // Wrap in a no-op IIFE so the reference is used but has no side-effects.
  ((): void => { if (isValidationSuccessful) { /* no-op */ } })();
  const [isLoadingEditData, setIsLoadingEditData] = useState<boolean>(false);

  // Fetch SSO providers on mount
  useEffect(() => {
    if (!initialFetchAttempted && !providersLoading) {
      // @ts-ignore
      dispatch(fetchSsoProviders());
    }
  }, [dispatch, initialFetchAttempted, providersLoading]);

  // Fetch and populate form data when in edit mode
  useEffect(() => {
    const fetchEditData = async () => {
      if (!isEditMode || !editProviderId) {
        return;
      }

      setIsLoadingEditData(true);
      try {
        const { fetchSsoConfigsFromApi } = await import('../services/ssoConfigFetchService');
        const { mapProviderNameToId, mapProviderIdToName } = await import('../services/ssoConfigSaveService');
        
        // Fetch all SSO configs
        const existingConfigs = await fetchSsoConfigsFromApi();
        console.log('Fetched existing SSO configs for edit:', existingConfigs);
        
        // Map provider name to provider ID for comparison
        const providerId = mapProviderNameToId(editProviderId);
        console.log('Mapped provider ID for edit:', providerId, 'for provider:', editProviderId);
        
        // Find the config for this provider
        const existingConfig = existingConfigs.find(config => {
          return String(config.provider_id) === String(providerId);
        });
        
        if (existingConfig) {
          // Map provider_id (number) back to provider name
          const providerName = mapProviderIdToName(existingConfig.provider_id);
          
          // Map auth_protocol from API format to form format
          let authProtocol: 'SAML 2.0' | 'OAuth 2.0' = 'SAML 2.0';
          if (existingConfig.auth_protocol) {
            const protocolLower = existingConfig.auth_protocol.toLowerCase();
            if (protocolLower === 'oauth2' || protocolLower === 'oauth 2.0') {
              authProtocol = 'OAuth 2.0';
            }
          }
          
          // Populate form with existing data
          const editFormData: SsoFormData = {
            provider_id: providerName,
            auth_protocol: authProtocol,
            client_id: existingConfig.client_id || undefined,
            client_secret: existingConfig.client_secret || undefined,
            idp_url: existingConfig.idp_url || undefined,
            redirect_url: existingConfig.redirect_url || undefined,
            tenant_id: existingConfig.tenant_id || undefined,
            certificate: existingConfig.certificate || undefined,
          };
          
          console.log('Populating form with edit data:', editFormData);
          setFormData(editFormData);
          
          // Store initial form data for reset functionality
          initialFormRef.current = normalizeForm(editFormData);
          // Store the original protocol
          originalProtocolRef.current = authProtocol;
        } else {
          console.warn('No existing config found for provider:', editProviderId);
        }
      } catch (error) {
        console.error('Error fetching edit data:', error);
      } finally {
        setIsLoadingEditData(false);
      }
    };

    fetchEditData();
  }, [isEditMode, editProviderId]);

  const getBasePath = () => getBasePathFromPathname(location.pathname);

  // Handle back navigation
    const handleBack = useCallback(() => {
      const basePath = getBasePath();
      // Check if returnPath is provided in location state (from View page or Authentication List)
      const locationState = location.state as { returnPath?: string } | null;
      const returnPath = locationState?.returnPath;
      
      if (returnPath) {
        // Redirect to the specified return path (View page or Authentication List)
        navigate(returnPath, { replace: true });
      } else {
        // Default: redirect to Authentication List page
        navigate(`${basePath}/authentication`, { replace: true });
      }
    }, [navigate, location]);

  // Handle cancel
  const handleCancel = useCallback(() => {
    if (isFormModified) {
      setConfirmType('cancel');
      setConfirmMessage('Once clicked, all newly entered data will be lost and the screen will be closed. Do you want to continue?');
      setConfirmOpen(true);
    } else {
      handleBack();
    }
  }, [isFormModified, handleBack]);

  // Handle reset
  const handleReset = useCallback(() => {
    if (isFormModified) {
      setConfirmType('reset');
      setConfirmMessage('Once clicked, it will revert all entered data. Do you want to continue?');
      setConfirmOpen(true);
    } else {
      // In edit mode, restore to original auto-filled values
      if (isEditMode && initialFormRef.current) {
        setFormData(initialFormRef.current);
      } else {
        // In create mode, clear the form
      setFormData({
        auth_protocol: 'SAML 2.0', // Reset to SAML 2.0 as default
      });
      }
      setValidationErrors({});
      setIsFormModified(false);
      setIsValidationSuccessful(false);
    }
  }, [isFormModified, isEditMode]);

  // Handle save
  const handleSave = useCallback(async () => {
    setLoading(true);
    try {
      // Import save services
      const { saveSsoConfig, mapProviderNameToId } = await import('../services/ssoConfigSaveService');
      const { saveSsoProvider } = await import('../services/ssoProviderSaveService');
      const { fetchSsoConfigsFromApi } = await import('../services/ssoConfigFetchService');
      
      console.log('Saving SSO configuration:', formData);
      
      // Step 1: Fetch existing SSO configs to check if record exists
      const existingConfigs = await fetchSsoConfigsFromApi();
      console.log('Fetched existing SSO configs:', existingConfigs);
      
      // Step 2: Map provider name to provider ID for comparison
      const providerId = formData.provider_id ? mapProviderNameToId(formData.provider_id) : null;
      console.log('Mapped provider ID:', providerId, 'for provider:', formData.provider_id);
      
      // Step 3: Check if a record exists for the selected provider
      // Compare provider_id (number in DB) with mapped provider ID
      // Handle both string and number comparisons for robustness
      let existingConfig = existingConfigs.find(config => {
        const configProviderId = config.provider_id ? String(config.provider_id).trim() : null;
        const mappedProviderId = providerId ? String(providerId).trim() : null;
        
        // Compare as strings after trimming
        const isMatch = configProviderId === mappedProviderId;
        
        console.log('Comparing config provider_id:', configProviderId, 'with mapped provider ID:', mappedProviderId, 'Match:', isMatch);
        
        return isMatch;
      });
      
      // Fallback: If not found by ID, try to find by converting provider_id back to name and comparing
      // This handles edge cases where the ID mapping might not match exactly
      if (!existingConfig && providerId && formData.provider_id) {
        const { mapProviderIdToName } = await import('../services/ssoConfigSaveService');
        const formProviderName = formData.provider_id;
        existingConfig = existingConfigs.find(config => {
          if (!config.provider_id) return false;

          // Convert the stored provider_id back to provider name
          const storedProviderName = mapProviderIdToName(Number(config.provider_id));
          const normalizedStored = storedProviderName.toLowerCase().trim().replace(/[\s_]/g, '');
          const normalizedForm = formProviderName.toLowerCase().trim().replace(/[\s_]/g, '');

          // Check if they match (handles Microsoft vs Microsoft 365, Google vs Google Workspace)
          const isMatch = normalizedStored === normalizedForm ||
            (normalizedStored.includes('microsoft') && normalizedForm.includes('microsoft')) ||
            (normalizedStored.includes('google') && normalizedForm.includes('google'));

          console.log('Fallback comparison - stored provider:', storedProviderName, 'form provider:', formProviderName, 'Match:', isMatch);

          return isMatch;
        });
      }
      
      let operation: 'n' | 'u';
      // Create config data with proper typing for save service
      const configDataToSave: any = { ...formData };
      
      if (existingConfig) {
        // Record exists - update it (regardless of protocol change)
        operation = 'u';
        configDataToSave.config_id = existingConfig.config_id;
        console.log('Found existing config for provider:', formData.provider_id, 'with config_id:', existingConfig.config_id);
        console.log('Updating existing SSO config record (protocol may be different)');
      } else {
        // No record exists - insert new
        operation = 'n';
        console.log('No existing config found for provider:', formData.provider_id, 'with provider ID:', providerId);
        console.log('Available configs provider_ids:', existingConfigs.map(c => c.provider_id));
        console.log('Creating new SSO config record');
      }
      
      // Step 4: Clean certificate if present before saving
      if (configDataToSave.certificate) {
        const { cleanCertificate } = await import('../services/ssoConfigSaveService');
        configDataToSave.certificate = cleanCertificate(configDataToSave.certificate);
      }
      
      // Step 5: Save SSO config (update or insert)
      await saveSsoConfig(configDataToSave, operation);
      
      // Step 6: Update sso_provider table with is_active and is_enable = true
      if (formData.provider_id) {
        const ssoProviderData = {
          name: formData.provider_id, // provider_id in formData is the provider name
          is_active: true,
          is_enable: true,
        };
        
        console.log('Updating SSO provider:', ssoProviderData);
        // Use name as unique column for update since we're updating by provider name
        await saveSsoProvider(ssoProviderData, 'u', true);
      }
      
      // Step 7: Update authentication_configuration table to set isConfigure = true for SSO
      try {
        const { fetchAuthenticationConfigurationsFromApi } = await import('../services/authenticationConfigurationFetchService');
        const { updateAuthenticationConfigurationIsConfigure } = await import('../services/authenticationConfigurationSaveService');
        
        const authConfigs = await fetchAuthenticationConfigurationsFromApi();
        // Find SSO configuration - it might be "Single Sign On" or "SSO" or similar
        const ssoConfig = authConfigs.find(config => {
          const normalizedType = config.AuthenticationType.toLowerCase().trim();
          return normalizedType.includes('single sign on') || normalizedType.includes('sso');
        });
        
        if (ssoConfig) {
          console.log('Updating authentication_configuration isConfigure for SSO:', ssoConfig.AuthenticationType);
          await updateAuthenticationConfigurationIsConfigure(ssoConfig.AuthenticationType, true);
        } else {
          console.warn('SSO authentication configuration not found in database');
        }
      } catch (error) {
        console.error('Error updating authentication_configuration for SSO:', error);
        // Don't throw - this is a secondary update, we don't want to fail the whole save
      }
      
      // Navigate back after successful save
      if (!formData.addAnother) {
        handleBack();
      } else {
        // Reset form for adding another
        setFormData({
          auth_protocol: 'SAML 2.0', // Reset to SAML 2.0 as default
        });
        setValidationErrors({});
        setIsFormModified(false);
        setIsValidationSuccessful(false);
      }
    } catch (error: any) {
      console.error('Error saving SSO configuration:', error);
      // Error will be handled by the calling component
      throw error;
    } finally {
      setLoading(false);
    }
  }, [formData, handleBack]);

  // Alphabetical comparator using localeCompare for stable, case-insensitive sorting
  const localeStringCompare = (a: string, b: string) =>
    String(a).localeCompare(String(b), undefined, { sensitivity: 'base' });

  // Handle confirm dialog
  const handleConfirmYes = useCallback(() => {
    if (confirmType === 'reset') {
      // In edit mode, restore to original auto-filled values
      if (isEditMode && initialFormRef.current) {
        setFormData(initialFormRef.current);
      } else {
        // In create mode, clear the form
      setFormData({
        auth_protocol: 'SAML 2.0', // Reset to SAML 2.0 as default
      });
      }
      setValidationErrors({});
      setIsFormModified(false);
      setIsValidationSuccessful(false);
    } else if (confirmType === 'cancel') {
      handleBack();
    }
    setConfirmOpen(false);
    setConfirmType(null);
    setConfirmMessage('');
  }, [confirmType, handleBack, isEditMode]);

  const handleConfirmNo = useCallback(() => {
    setConfirmOpen(false);
    setConfirmType(null);
    setConfirmMessage('');
  }, []);

  // Keep a normalized snapshot of the initial form to compute dirty state correctly
  const initialFormRef = useRef<SsoFormData | null>(null);
  // Store the original protocol to detect when switching back to it
  const originalProtocolRef = useRef<'SAML 2.0' | 'OAuth 2.0' | null>(null);

  const normalizeForm = (input: Partial<SsoFormData>): SsoFormData => {
    const keys: (keyof SsoFormData)[] = [
      'provider_id',
      'auth_protocol',
      'client_id',
      'client_secret',
      'idp_url',
      'redirect_url',
      'tenant_id',
      'certificate',
      'addAnother',
    ];

    const out: any = {};
    keys.forEach((k) => {
      let v: any = (input as any)[k];
      if (typeof v === 'string') {
        v = v.trim();
        if (v === '') v = undefined;
      }
      if (v === null) v = undefined;
      if (v !== undefined) out[k] = v;
    });

    // Ensure auth_protocol default is present
    if (!out.auth_protocol) out.auth_protocol = 'SAML 2.0';

    return out as SsoFormData;
  };

  const stableStringify = (obj: any) => {
    if (!obj || typeof obj !== 'object') return JSON.stringify(obj);
    const keys = Object.keys(obj).sort((a, b) =>
      String(a).localeCompare(String(b), undefined, { sensitivity: 'base' })
    );
    const ordered: any = {};
    keys.forEach((k) => { ordered[k] = obj[k]; });
    return JSON.stringify(ordered);
  };

  // Initialize initialFormRef once and compute dirty state whenever formData changes
  useEffect(() => {
    const normalizedCurrent = normalizeForm(formData);

    // Only set initial form ref if it's not already set (to preserve edit mode initial values)
    if (!initialFormRef.current) {
      // Capture first-seen normalized form as the initial state
      initialFormRef.current = normalizedCurrent;
      setIsFormModified(false);
      return;
    }

    const initialStr = stableStringify(initialFormRef.current);
    const currentStr = stableStringify(normalizedCurrent);
    const modified = initialStr !== currentStr;
    setIsFormModified(modified);
  }, [formData]);

  // Handle input change
  const handleInputChange = useCallback((field: string, value: any) => {
    const normalizeProvider = (v?: string) => v?.toLowerCase().trim().replace(/[\s_]/g, '');
    const getProviderKind = (v?: string): 'google' | 'microsoft' | 'other' => {
      const n = normalizeProvider(v);
      if (n === 'google' || n === 'googleworkspace') return 'google';
      if (n === 'microsoft' || n === 'microsoft365') return 'microsoft';
      return 'other';
    };
      const buildProtocolChange = (
      prev: SsoFormData,
      protocol: 'SAML 2.0' | 'OAuth 2.0'
    ): SsoFormData => {
      const isSwitchingProtocol = prev.auth_protocol && prev.auth_protocol !== protocol;
      if (!isSwitchingProtocol) {
        return { ...prev, auth_protocol: protocol } as SsoFormData;
      }

      const isSwitchingBackToOriginal =
        isEditMode &&
        originalProtocolRef.current !== null &&
        protocol === originalProtocolRef.current &&
        initialFormRef.current !== null;

      if (isSwitchingBackToOriginal) {
        console.log('Switching back to original protocol, restoring initial form state');
        return { ...initialFormRef.current!, auth_protocol: protocol };
      }

      // When switching protocol, do not preserve protocol-specific or connection fields.
      // Clear fields so the form starts fresh for the newly selected protocol.
      return {
        provider_id: prev.provider_id,
        auth_protocol: protocol,
      } as SsoFormData;
    };

    setFormData((prev) => {
      const protocol = value as 'SAML 2.0' | 'OAuth 2.0';

      if (field === 'auth_protocol') {
        return buildProtocolChange(prev, protocol);
      }

      if (field === 'provider_id' && value) {
        const kind = getProviderKind(value);
        // Preserve shared fields (idp_url, redirect_url, tenant_id) when switching provider
        // so values entered for Microsoft are preserved if user toggles provider or protocol.
        if (kind === 'google') {
          return { ...prev, provider_id: value, auth_protocol: 'OAuth 2.0', idp_url: prev.idp_url, redirect_url: prev.redirect_url, tenant_id: prev.tenant_id } as SsoFormData;
        }
        if (kind === 'microsoft') {
          return { ...prev, provider_id: value, auth_protocol: 'SAML 2.0', idp_url: prev.idp_url, redirect_url: prev.redirect_url, tenant_id: prev.tenant_id } as SsoFormData;
        }
        return { ...prev, provider_id: value } as SsoFormData;
      }

      return { ...prev, [field]: value } as SsoFormData;
    });

    // Reset validation success when form is modified
    setIsValidationSuccessful(false);
    if (validationErrors[field as keyof ValidationErrors]) {
      setValidationErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }, [validationErrors, isEditMode]);

  // Check if reset is enabled
  const isResetEnabled = useCallback(() => {
    return isFormModified;
  }, [isFormModified]);

  // Check if save is enabled - always disabled in SSO Config module
  const isSaveEnabled = useCallback(() => {
    // Save button must always stay disabled in SSO Config module
    return false;
  }, []);

  // Get provider options for dropdown
  const providerOptions = providers.map(provider => provider.name);

  return {
    formData,
    validationErrors,
    loading,
    confirmOpen,
    confirmMessage,
    handleInputChange,
    handleReset,
    handleCancel,
    handleBack,
    handleSave,
    handleConfirmYes,
    handleConfirmNo,
    isResetEnabled,
    isSaveEnabled,
    setValidationErrors,
    setIsValidationSuccessful,
    providerOptions,
    providersLoading,
    isEditMode,
    isLoadingEditData,
    // Locale-aware string compare helper
    localeStringCompare,
  };
};

