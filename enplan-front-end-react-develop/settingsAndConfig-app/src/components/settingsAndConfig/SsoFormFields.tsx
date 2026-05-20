import React, { Suspense, useMemo } from 'react';
import { Security } from '@carbon/icons-react';
import ValidateActionButton from './ValidateActionButton';
import { Box, RadioGroup, FormControlLabel } from '@mui/material';
import { ssoConfigurationStyles } from '../../styles/ssoConfiguration.styles';
import FieldWithHelpIcon from './FieldWithHelpIcon';
import { validateSsoConfiguration, SsoValidationRequest } from '../../services/ssoValidationService';

// Module Federation imports
const FormSection = React.lazy(() => import('commonApp/FormSection'));
const TextField = React.lazy(() => import('commonApp/TextField'));
const SelectField = React.lazy(() => import('commonApp/SelectField'));
const CustomRadio = React.lazy(() => import('commonApp/CustomRadio'));

// Security icon from Carbon icons

// Button styles are now handled by the shared ValidateActionButton helpers
const getFlexBetweenContainerStyles = () => ({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center'
});
interface SsoFormFieldsProps {
  formData: any;
  validationErrors: any;
  providerOptions: string[];
  onInputChange: (field: string, value: any) => void;
  onValidationSuccess?: (message: string) => void;
  onValidationError?: (message: string) => void;
  isEditMode?: boolean;
  isFormModified?: boolean;
}

const SsoFormFields: React.FC<SsoFormFieldsProps> = ({
  formData,
  validationErrors,
  providerOptions,
  onInputChange,
  onValidationSuccess,
  onValidationError,
  isEditMode = false,
  isFormModified = false,
}) => {
  // Check if all required fields are filled based on selected protocol
  const isValidateEnabled = useMemo(() => {
    const baseFields = !!(
      (formData?.provider_id ?? false) &&
      (formData?.auth_protocol ?? false) &&
      (formData?.tenant_id ?? false) &&
      (formData?.idp_url ?? false)
    );

    if (formData?.auth_protocol === 'SAML 2.0') {
      return baseFields && !!formData?.certificate;
    }

    if (formData?.auth_protocol === 'OAuth 2.0') {
      return (
        baseFields &&
        !!((formData?.client_id ?? false) && (formData?.client_secret ?? false) && (formData?.redirect_url ?? false))
      );
    }

    return baseFields;
  }, [formData]);

  // If in edit mode require that form is modified to enable Validate
  const effectiveValidateEnabled = useMemo(() => {
    if (isEditMode) {
      return Boolean(isFormModified) && Boolean(isValidateEnabled);
    }
    return Boolean(isValidateEnabled);
  }, [isEditMode, isFormModified, isValidateEnabled]);

  // Map auth protocol to API format
  const mapAuthProtocolToApi = (protocol: string): string => {
    if (protocol === 'SAML 2.0') return 'saml';
    if (protocol === 'OAuth 2.0') return 'oauth2';
    return protocol.toLowerCase().replace(/\s+/g, '');
  };

  // Get provider name - provider_id is the provider name from the dropdown
  // Map to the format expected by the validation API
  const normalizeProviderId = (providerId?: string) =>
    providerId?.toLowerCase().trim().replace(/[\s_]/g, '') ?? '';

  const getProviderName = (providerId: string): string => {
    if (!providerId) return '';

    const normalized = normalizeProviderId(providerId);

    if (normalized === 'microsoft365' || normalized === 'microsoft') return 'microsoft';
    if (normalized === 'googleworkspace' || normalized === 'google') return 'google';

    return providerId.toLowerCase().replace(/\s+/g, '_');
  };

  // Validate redirectUrl format
  const validateRedirectUrl = (redirectUrl: string): boolean => {
    if (!redirectUrl?.trim()) {
      return false;
    }

    // Must start with http:// or https://
    if (!/^https?:\/\//i.test(redirectUrl)) {
      return false;
    }

    // Cannot contain spaces
    if (redirectUrl.includes(' ')) {
      return false;
    }

    // Try to create a URL object to validate format
    try {
      const url = new URL(redirectUrl);
      if (!url.hostname || url.hostname.trim() === '') return false;
      return true;
    } catch (error: any) {
      console.error('validateRedirectUrl: invalid URL', error?.message ?? error);
      return false;
    }
  };
  const buildValidationRequest = async (): Promise<SsoValidationRequest> => {
    const request: SsoValidationRequest = {
      provider: getProviderName(formData.provider_id),
      tenantId: formData.tenant_id,
      idpUrl: formData.idp_url,
      authProtocol: mapAuthProtocolToApi(formData.auth_protocol),
    };

    if (formData?.auth_protocol === 'OAuth 2.0') {
      request.clientId = formData.client_id;
      request.clientSecret = formData.client_secret;
    }

    // Include redirectUri when present for OAuth and SAML protocols
    if (
      (formData?.auth_protocol === 'OAuth 2.0' || formData?.auth_protocol === 'SAML 2.0') &&
      formData?.redirect_url
    ) {
      request.redirectUri = formData.redirect_url;
    }

    if (formData?.auth_protocol === 'SAML 2.0' && formData?.certificate) {
      const { cleanCertificate } = await import('../../services/ssoConfigSaveService');
      request.certificate = cleanCertificate(formData.certificate);
    }

    return request;
  };
  const getSuccessMessageForProvider = (prov: string, protocolLabel: string) => {
    if (prov === 'google') return 'Google SSO authentication successful. You are now signed in using OAuth.';
    if (prov === 'microsoft') return `Microsoft SSO authentication successful. You are now signed in using ${protocolLabel}.`;
    return `SSO authentication successful. You are now signed in using ${protocolLabel}.`;
  };

  const getFailureMessageForProvider = (prov: string, generic = 'SSO validation failed. Please check all entered values and try again.') => {
    if (prov === 'google') return 'Google SSO authentication failed. Please check all entered values and try again.';
    if (prov === 'microsoft') return 'Microsoft SSO authentication failed. Please check all entered values and try again.';
    return generic;
  };

  const handleValidate = async () => {
    if (!isValidateEnabled) return;

    // Frontend validation: redirect URL when required
    if (formData?.auth_protocol === 'OAuth 2.0' || formData?.auth_protocol === 'SAML 2.0') {
      const ok = validateRedirectUrl(formData?.redirect_url ?? '');
      if (!ok) {
        onValidationError?.('Validation failed. Redirect URL must be a valid absolute URL (https://...).');
        return;
      }
    }

    try {
      const request = await buildValidationRequest();
      const response = await validateSsoConfiguration(request);
      const prov = getProviderName(formData.provider_id);
      const protocolLabel = formData?.auth_protocol === 'SAML 2.0' ? 'SAML' : 'OAuth';

      if (response?.success) {
        onValidationSuccess?.(getSuccessMessageForProvider(prov, protocolLabel));
        return;
      }

      onValidationError?.(getFailureMessageForProvider(prov));
    } catch (error: any) {
      console.error('SSO validation API error:', error?.message ?? error);
      const provErr = getProviderName(formData.provider_id);
      onValidationError?.(getFailureMessageForProvider(provErr, 'An error occurred while validating SSO configuration. Please check all entered values and try again.'));
    }
  };

  return (
    <Box sx={ssoConfigurationStyles.entityFormContainer}>
      {/* Provider Details Section */}
      <Suspense fallback={<div></div>}>
        <Box sx={{ gap: 1.5, mb: 0 }}>
          {/* Header with title and Validate button */}
          <Box sx={{ ...getFlexBetweenContainerStyles(), mb: 1.5 }}>
            <FormSection title="Provider Details" marginBottom={0} />
            <ValidateActionButton
              icon={<Security size={18} style={{ color: '#D0F0FF' }} />}
              text="Validate"
              onClick={handleValidate}
              disabled={!effectiveValidateEnabled}
              variant="validate"
            />
          </Box>
          <Box sx={ssoConfigurationStyles.formRow}>
            <Box sx={ssoConfigurationStyles.formField}>
              <Suspense fallback={<div></div>}>
                <FieldWithHelpIcon tooltipText="Select the identity provider you want to use for Single Sign-On (e.g., Microsoft Azure AD or Google Workspace">
                  <SelectField
                    label="SSO Provider"
                    value={formData.provider_id || ''}
                    onChange={(value: any) => onInputChange('provider_id', value)}
                    options={providerOptions}
                    placeholder="Select SSO Provider"
                    required
                    error={!!validationErrors.provider_id}
                    errorMessage={validationErrors.provider_id}
                    disabled={isEditMode}
                  />
                </FieldWithHelpIcon>
              </Suspense>
            </Box>
            <Box sx={ssoConfigurationStyles.formField}>
              <FieldWithHelpIcon tooltipText="Choose the protocol your IdP supports for authentication. Use SAML 2.0 for enterprise SSO, or OAuth/OpenID Connect for modern cloud apps.">
                <Box sx={{ width: '100%' }} className="form-field">
                  <label className="form-field__label">
                    Authentication Protocol
                    {validationErrors.auth_protocol && (
                      <Box component="span" sx={{
                        color: '#d32f2f',
                        fontSize: '12px',
                        marginLeft: '8px'
                      }}>
                        {validationErrors.auth_protocol}
                      </Box>
                    )}
                  </label>
                  <Box sx={{ 
                    display: 'flex',
                    alignItems: 'center',
                    height: '30px',
                    marginTop: 0,
                    width: '100%',
                    position: 'relative'
                  }}>
                    <Suspense fallback={<div></div>}>
                      <RadioGroup
                        row
                        value={formData.auth_protocol || (formData.provider_id?.toLowerCase().trim().replace(/[\s_]/g, '') === 'google' || formData.provider_id?.toLowerCase().trim().replace(/[\s_]/g, '') === 'googleworkspace' ? 'OAuth 2.0' : 'SAML 2.0')}
                        onChange={(e) => onInputChange('auth_protocol', e.target.value)}
                        sx={{
                          display: 'flex',
                          flexDirection: 'row',
                          margin: 0,
                          width: '100%',
                          alignItems: 'center',
                          position: 'relative'
                        }}
                      >
                        {/* Only show SAML 2.0 option if provider is not Google Workspace */}
                        {formData.provider_id?.toLowerCase().trim().replace(/[\s_]/g, '') !== 'google' && formData.provider_id?.toLowerCase().trim().replace(/[\s_]/g, '') !== 'googleworkspace' && (
                          <FormControlLabel
                            value="SAML 2.0"
                            control={<CustomRadio />}
                            label="SAML 2.0"
                            sx={{
                              margin: 0,
                              marginRight: 2,
                              '& .MuiFormControlLabel-label': {
                                fontFamily: "'InterTight-Regular', 'Inter Tight', sans-serif",
                                fontWeight: 400,
                                fontSize: '12px',
                                color: '#5F6368',
                                marginLeft: '8px'
                              }
                            }}
                          />
                        )}
                        <FormControlLabel
                          value="OAuth 2.0"
                          control={<CustomRadio />}
                          label="OAuth 2.0"
                          sx={{
                            margin: 0,
                            marginRight: 0,
                            '& .MuiFormControlLabel-label': {
                              fontFamily: "'InterTight-Regular', 'Inter Tight', sans-serif",
                              fontWeight: 400,
                              fontSize: '12px',
                              color: '#5F6368',
                              marginLeft: '8px'
                            }
                          }}
                        />
                      </RadioGroup>
                    </Suspense>
                  </Box>
                </Box>
              </FieldWithHelpIcon>
            </Box>
            <Box sx={ssoConfigurationStyles.formField} />
            <Box sx={ssoConfigurationStyles.formField} />
          </Box>
        </Box>
      </Suspense>

      {/* Connection Settings Section */}
      <Box sx={{ mb: 0 }}>
        <Suspense fallback={<div></div>}>
          <FormSection title="Connection Settings">
            <Box sx={ssoConfigurationStyles.formRow}>
              {/* OAuth 2.0 Fields - Only show when OAuth 2.0 is selected */}
              {formData.auth_protocol === 'OAuth 2.0' && (
                <>
                  <Box sx={ssoConfigurationStyles.formField}>
                    <Suspense fallback={<div></div>}>
                      <FieldWithHelpIcon tooltipText="Enter the Client ID generated when you registered the application in Microsoft Azure AD.">
                        <TextField
                          label="Client ID"
                          required
                          value={formData.client_id || ''}
                          onChange={(value: any) => onInputChange('client_id', value)}
                          error={!!validationErrors.client_id}
                          errorMessage={validationErrors.client_id}
                          placeholder="Enter Client ID"
                        />
                      </FieldWithHelpIcon>
                    </Suspense>
                  </Box>
                  <Box sx={ssoConfigurationStyles.formField}>
                    <Suspense fallback={<div></div>}>
                      <FieldWithHelpIcon tooltipText="Enter the Client Secret associated with your registered application in Microsoft Azure AD.">
                        <TextField
                          label="Client Secret"
                          required
                          value={formData.client_secret || ''}
                          onChange={(value: any) => onInputChange('client_secret', value)}
                          error={!!validationErrors.client_secret}
                          errorMessage={validationErrors.client_secret}
                          placeholder="Enter Client Secret"
                        />
                      </FieldWithHelpIcon>
                    </Suspense>
                  </Box>
                </>
              )}

              {/* IDP URL - Show for both SAML 2.0 and OAuth 2.0 */}
              <Box sx={ssoConfigurationStyles.formField}>
                <Suspense fallback={<div></div>}>
                  <FieldWithHelpIcon tooltipText="Enter the Identity Provider (IdP) login URL provided by Microsoft.">
                    <TextField
                      label="IDP URL"
                      required
                      value={formData.idp_url || ''}
                      onChange={(value: any) => onInputChange('idp_url', value)}
                      error={!!validationErrors.idp_url}
                      errorMessage={validationErrors.idp_url}
                      placeholder="Enter Idp URL"
                    />
                  </FieldWithHelpIcon>
                </Suspense>
              </Box>

              {/* Redirect URL - show for OAuth 2.0 and SAML 2.0 */}
              {(formData.auth_protocol === 'OAuth 2.0' || formData.auth_protocol === 'SAML 2.0') && (
                <Box sx={ssoConfigurationStyles.formField}>
                  <Suspense fallback={<div></div>}>
                    <FieldWithHelpIcon tooltipText="Enter the Redirect URL configured in your identity provider (OAuth redirect or SAML assertion Consumer Service URL).">
                      <TextField
                        label="Redirect URL"
                        required
                        value={formData.redirect_url || ''}
                        onChange={(value: any) => onInputChange('redirect_url', value)}
                        error={!!validationErrors.redirect_url}
                        errorMessage={validationErrors.redirect_url}
                        placeholder="Enter Redirect URL"
                      />
                    </FieldWithHelpIcon>
                  </Suspense>
                </Box>
              )}

              {/* Tenant ID - Show for both SAML 2.0 and OAuth 2.0 */}
              <Box sx={ssoConfigurationStyles.formField}>
                <Suspense fallback={<div></div>}>
                  <FieldWithHelpIcon tooltipText="Enter the unique Tenant ID assigned to your organization by Microsoft Azure AD.">
                    <TextField
                      label="Tenant ID"
                      required
                      value={formData.tenant_id || ''}
                      onChange={(value: any) => onInputChange('tenant_id', value)}
                      error={!!validationErrors.tenant_id}
                      errorMessage={validationErrors.tenant_id}
                      placeholder="Enter Tenant Id"
                    />
                  </FieldWithHelpIcon>
                </Suspense>
              </Box>

              {/* Certificate - Only show for SAML 2.0 */}
              {formData.auth_protocol === 'SAML 2.0' && (
                <Box sx={ssoConfigurationStyles.formField}>
                  <Suspense fallback={<div></div>}>
                    <FieldWithHelpIcon tooltipText="Enter the certificate provided by your Identity Provider (IdP).">
                      <TextField
                        label="Certificate"
                        required
                        value={formData.certificate || ''}
                        onChange={(value: any) => onInputChange('certificate', value)}
                        error={!!validationErrors.certificate}
                        errorMessage={validationErrors.certificate}
                        placeholder="Enter Certificate"
                      />
                    </FieldWithHelpIcon>
                  </Suspense>
                </Box>
              )}
            </Box>
          </FormSection>
        </Suspense>
      </Box>
    </Box>
  );
};

export default SsoFormFields;
