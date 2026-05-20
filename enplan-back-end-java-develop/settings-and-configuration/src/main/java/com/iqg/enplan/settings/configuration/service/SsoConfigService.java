package com.iqg.enplan.settings.configuration.service;

import com.iqg.enplan.settings.configuration.dto.GoogleSsoConfigRequest;
import com.iqg.enplan.settings.configuration.dto.MicrosoftSsoConfigRequest;
import com.iqg.enplan.settings.configuration.dto.SsoConfigDto;
import com.iqg.enplan.settings.configuration.model.SsoConfig;
import com.iqg.enplan.settings.configuration.model.SsoProvider;
import com.iqg.enplan.settings.configuration.repository.SsoConfigRepository;
import com.iqg.enplan.settings.configuration.repository.SsoProviderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class SsoConfigService {

    private static final String PROVIDER_MICROSOFT = "microsoft";
    private static final String PROVIDER_GOOGLE = "google";
    private static final String PROTOCOL_SAML2 = "saml2";
    private static final String PROTOCOL_OAUTH2 = "oauth2";

    private final SsoConfigRepository ssoConfigRepository;
    private final SsoProviderRepository ssoProviderRepository;

    public List<SsoConfig> getAll() {
        return ssoConfigRepository.findAll();
    }

    public Optional<SsoConfig> getById(Long id) {
        return ssoConfigRepository.findById(id);
    }

    public SsoConfig save(SsoConfigDto dto) {
        if (!ssoProviderRepository.existsById(dto.getProviderId())) {
            throw new IllegalArgumentException("Invalid provider ID");
        }
        // Fallback login method validation removed - accept any value or null
        // This allows flexibility for custom fallback methods

        SsoConfig config = new SsoConfig();
        if (dto.getConfigId() != null) {
            config.setConfigId(dto.getConfigId());
        }
        config.setProviderId(dto.getProviderId());
        config.setClientId(dto.getClientId());
        config.setClientSecret(dto.getClientSecret());
        config.setIdpUrl(dto.getIdpUrl());
        config.setCertificate(dto.getCertificate());
        config.setRedirectUrl(dto.getRedirectUrl());
        config.setTenantId(dto.getTenantId());
        config.setAuthProtocol(dto.getAuthProtocol());

        return ssoConfigRepository.save(config);
    }

    /**
     * Saves Microsoft SSO configuration for both OAuth 2.0 and SAML 2.0.
     * Automatically resolves provider ID from provider name.
     * Validates required fields based on authentication protocol.
     *
     * @param request the Microsoft SSO configuration request
     * @return the saved SsoConfig entity
     * @throws IllegalArgumentException if provider not found or validation fails
     */
    public SsoConfig saveMicrosoftConfig(MicrosoftSsoConfigRequest request) {
        log.info("Saving Microsoft SSO configuration for protocol: {}", request.getAuthProtocol());

        Long providerId = resolveProviderId(PROVIDER_MICROSOFT);
        String authProtocol = normalizeAuthProtocol(request.getAuthProtocol());
        validateMicrosoftRequestFields(request, authProtocol);

        SsoConfig config = getOrCreateConfig(PROVIDER_MICROSOFT, authProtocol);
        setMicrosoftConfigCommonFields(config, providerId, authProtocol, request);
        setMicrosoftConfigFields(config, request, authProtocol);

        SsoConfig saved = ssoConfigRepository.save(config);
        log.info("Microsoft SSO configuration saved successfully. Config ID: {}, Protocol: {}", 
                saved.getConfigId(), saved.getAuthProtocol());
        
        return saved;
    }

    /**
     * Saves Google SSO configuration for OAuth 2.0.
     * Automatically resolves provider ID from provider name.
     * Validates required fields for OAuth 2.0 protocol.
     *
     * @param request the Google SSO configuration request
     * @return the saved SsoConfig entity
     * @throws IllegalArgumentException if provider not found or validation fails
     */
    public SsoConfig saveGoogleConfig(GoogleSsoConfigRequest request) {
        log.info("Saving Google SSO configuration for protocol: {}", request.getAuthProtocol());

        Long providerId = resolveProviderId(PROVIDER_GOOGLE);
        String authProtocol = normalizeAuthProtocol(request.getAuthProtocol());
        validateGoogleProtocol(authProtocol);
        validateGoogleRequestFields(request);

        SsoConfig config = getOrCreateConfig(PROVIDER_GOOGLE, authProtocol);
        setGoogleConfigFields(config, providerId, authProtocol, request);

        SsoConfig saved = ssoConfigRepository.save(config);
        log.info("Google SSO configuration saved successfully. Config ID: {}, Protocol: {}", 
                saved.getConfigId(), saved.getAuthProtocol());
        
        return saved;
    }

    /**
     * Updates existing Microsoft SSO configuration for both OAuth 2.0 and SAML 2.0.
     * Validates that the configuration exists and belongs to Microsoft provider.
     * Validates required fields based on authentication protocol.
     *
     * @param configId the SSO configuration ID to update
     * @param request the Microsoft SSO configuration request
     * @return the updated SsoConfig entity
     * @throws IllegalArgumentException if configuration not found, provider mismatch, or validation fails
     */
    public SsoConfig updateMicrosoftConfig(Long configId, MicrosoftSsoConfigRequest request) {
        log.info("Updating Microsoft SSO configuration for configId: {}, protocol: {}", configId, request.getAuthProtocol());

        SsoConfig config = getAndVerifyConfig(configId, PROVIDER_MICROSOFT);
        String authProtocol = normalizeAuthProtocol(request.getAuthProtocol());
        validateMicrosoftRequestFields(request, authProtocol);

        setMicrosoftConfigCommonFields(config, config.getProviderId(), authProtocol, request);
        setMicrosoftConfigFields(config, request, authProtocol);

        SsoConfig saved = ssoConfigRepository.save(config);
        log.info("Microsoft SSO configuration updated successfully. Config ID: {}, Protocol: {}", 
                saved.getConfigId(), saved.getAuthProtocol());
        
        return saved;
    }

    /**
     * Updates existing Google SSO configuration for OAuth 2.0.
     * Validates that the configuration exists and belongs to Google provider.
     * Validates required fields for OAuth 2.0 protocol.
     *
     * @param configId the SSO configuration ID to update
     * @param request the Google SSO configuration request
     * @return the updated SsoConfig entity
     * @throws IllegalArgumentException if configuration not found, provider mismatch, or validation fails
     */
    public SsoConfig updateGoogleConfig(Long configId, GoogleSsoConfigRequest request) {
        log.info("Updating Google SSO configuration for configId: {}, protocol: {}", configId, request.getAuthProtocol());

        SsoConfig config = getAndVerifyConfig(configId, PROVIDER_GOOGLE);
        String authProtocol = normalizeAuthProtocol(request.getAuthProtocol());
        validateGoogleProtocol(authProtocol);
        validateGoogleRequestFields(request);

        setGoogleConfigFields(config, config.getProviderId(), authProtocol, request);

        SsoConfig saved = ssoConfigRepository.save(config);
        log.info("Google SSO configuration updated successfully. Config ID: {}, Protocol: {}", 
                saved.getConfigId(), saved.getAuthProtocol());
        
        return saved;
    }

    public void delete(Long id) {
        ssoConfigRepository.deleteById(id);
    }
    
    private String normalizeAuthProtocol(String authProtocol) {
        if (authProtocol == null) {
            return PROTOCOL_OAUTH2;
        }
        String normalized = authProtocol.toLowerCase().trim();
        if ("saml".equals(normalized) || normalized.startsWith(PROTOCOL_SAML2)) {
            return PROTOCOL_SAML2;
        }
        return normalized;
    }
    
    private void validateMicrosoftRequestFields(MicrosoftSsoConfigRequest request, String authProtocol) {
        if (PROTOCOL_OAUTH2.equals(authProtocol) || "oidc".equals(authProtocol)) {
            validateOAuth2Fields(request);
        } else if (PROTOCOL_SAML2.equals(authProtocol)) {
            validateSaml2Fields(request);
        }
    }
    
    private void validateOAuth2Fields(MicrosoftSsoConfigRequest request) {
        if (request.getClientId() == null || request.getClientId().trim().isEmpty()) {
            throw new IllegalArgumentException("Client ID is required for OAuth 2.0");
        }
        if (request.getClientSecret() == null || request.getClientSecret().trim().isEmpty()) {
            throw new IllegalArgumentException("Client Secret is required for OAuth 2.0");
        }
        if (request.getRedirectUrl() == null || request.getRedirectUrl().trim().isEmpty()) {
            throw new IllegalArgumentException("Redirect URL is required for OAuth 2.0");
        }
    }
    
    private void validateSaml2Fields(MicrosoftSsoConfigRequest request) {
        if (request.getCertificate() == null || request.getCertificate().trim().isEmpty()) {
            throw new IllegalArgumentException("Certificate is required for SAML 2.0");
        }
        // Validate certificate format
        if (!request.getCertificate().contains("-----BEGIN CERTIFICATE-----") ||
            !request.getCertificate().contains("-----END CERTIFICATE-----")) {
            throw new IllegalArgumentException("Certificate must be in PEM format with BEGIN and END headers");
        }
    }
    
    private void setMicrosoftConfigFields(SsoConfig config, MicrosoftSsoConfigRequest request, String authProtocol) {
        if (PROTOCOL_OAUTH2.equals(authProtocol) || "oidc".equals(authProtocol)) {
            setOAuth2ConfigFields(config, request);
        } else if (PROTOCOL_SAML2.equals(authProtocol)) {
            setSaml2ConfigFields(config, request);
        }
    }
    
    private void setOAuth2ConfigFields(SsoConfig config, MicrosoftSsoConfigRequest request) {
        config.setClientId(request.getClientId());
        config.setClientSecret(request.getClientSecret());
        config.setRedirectUrl(request.getRedirectUrl());
        config.setCertificate(null); // Not needed for OAuth
    }
    
    private void setSaml2ConfigFields(SsoConfig config, MicrosoftSsoConfigRequest request) {
        config.setCertificate(request.getCertificate());
        // Client ID and Secret are optional for SAML - set to null if not provided
        config.setClientId(request.getClientId() != null && !request.getClientId().trim().isEmpty() 
                ? request.getClientId() : null);
        config.setClientSecret(request.getClientSecret() != null && !request.getClientSecret().trim().isEmpty() 
                ? request.getClientSecret() : null);
        config.setRedirectUrl(request.getRedirectUrl() != null && !request.getRedirectUrl().trim().isEmpty() 
                ? request.getRedirectUrl() : null);
    }
    
    private void validateGoogleProtocol(String authProtocol) {
        if (!PROTOCOL_OAUTH2.equals(authProtocol) && !"oidc".equals(authProtocol)) {
            throw new IllegalArgumentException("Google only supports OAuth 2.0 or OIDC protocol");
        }
    }
    
    private void validateGoogleRequestFields(GoogleSsoConfigRequest request) {
        if (request.getClientId() == null || request.getClientId().trim().isEmpty()) {
            throw new IllegalArgumentException("Client ID is required for Google OAuth 2.0");
        }
        if (request.getClientSecret() == null || request.getClientSecret().trim().isEmpty()) {
            throw new IllegalArgumentException("Client Secret is required for Google OAuth 2.0");
        }
        if (request.getRedirectUrl() == null || request.getRedirectUrl().trim().isEmpty()) {
            throw new IllegalArgumentException("Redirect URL is required for Google OAuth 2.0");
        }
        if (request.getIdpUrl() == null || request.getIdpUrl().trim().isEmpty()) {
            throw new IllegalArgumentException("IdP URL is required for Google OAuth 2.0");
        }
    }
    
    /**
     * Resolves provider ID from provider name.
     */
    private Long resolveProviderId(String providerName) {
        Optional<SsoProvider> providerOpt = ssoProviderRepository.findByNameIgnoreCase(providerName);
        if (providerOpt.isEmpty()) {
            throw new IllegalArgumentException(providerName.substring(0, 1).toUpperCase() + providerName.substring(1) + 
                " provider not found. Please create it first in sso_provider table.");
        }
        return providerOpt.get().getProviderId();
    }
    
    /**
     * Gets or creates SSO config for a provider and protocol.
     */
    private SsoConfig getOrCreateConfig(String providerName, String authProtocol) {
        Optional<SsoConfig> existingConfig = ssoConfigRepository
                .findByProviderNameAndAuthProtocol(providerName, authProtocol);

        if (existingConfig.isPresent()) {
            log.info("Updating existing {} SSO configuration for protocol: {}", providerName, authProtocol);
            return existingConfig.get();
        } else {
            log.info("Creating new {} SSO configuration for protocol: {}", providerName, authProtocol);
            return new SsoConfig();
        }
    }
    
    /**
     * Gets and verifies SSO config belongs to specified provider.
     */
    private SsoConfig getAndVerifyConfig(Long configId, String expectedProviderName) {
        Optional<SsoConfig> existingConfigOpt = ssoConfigRepository.findById(configId);
        if (existingConfigOpt.isEmpty()) {
            throw new IllegalArgumentException("SSO configuration with ID " + configId + " not found");
        }

        SsoConfig config = existingConfigOpt.get();
        Optional<SsoProvider> providerOpt = ssoProviderRepository.findById(config.getProviderId());
        if (providerOpt.isEmpty() || !expectedProviderName.equalsIgnoreCase(providerOpt.get().getName())) {
            throw new IllegalArgumentException("Configuration with ID " + configId + " is not a " + 
                expectedProviderName.substring(0, 1).toUpperCase() + expectedProviderName.substring(1) + " SSO configuration");
        }
        return config;
    }
    
    /**
     * Sets common Microsoft config fields.
     */
    private void setMicrosoftConfigCommonFields(SsoConfig config, Long providerId, String authProtocol, MicrosoftSsoConfigRequest request) {
        config.setProviderId(providerId);
        config.setAuthProtocol(authProtocol);
        config.setIdpUrl(request.getIdpUrl());
        config.setTenantId(request.getTenantId());
    }
    
    /**
     * Sets Google config fields.
     */
    private void setGoogleConfigFields(SsoConfig config, Long providerId, String authProtocol, GoogleSsoConfigRequest request) {
        config.setProviderId(providerId);
        config.setAuthProtocol(authProtocol);
        config.setClientId(request.getClientId());
        config.setClientSecret(request.getClientSecret());
        config.setIdpUrl(request.getIdpUrl());
        config.setRedirectUrl(request.getRedirectUrl());
        config.setTenantId(request.getTenantId());
        config.setCertificate(null); // Not needed for OAuth 2.0
    }
}
