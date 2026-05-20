package com.iqg.enplan.settings.configuration.service.impl;

import com.iqg.enplan.settings.configuration.dto.SsoAuthenticationRequest;
import com.iqg.enplan.settings.configuration.exception.SsoAuthenticationException;
import com.iqg.enplan.settings.configuration.exception.SsoConfigurationException;
import com.iqg.enplan.settings.configuration.model.SsoConfig;
import com.iqg.enplan.settings.configuration.repository.SsoConfigRepository;
import lombok.extern.slf4j.Slf4j;

/**
 * Base class for SSO authentication services to reduce code duplication.
 * Provides common methods for configuration retrieval and protocol validation.
 */
@Slf4j
public abstract class BaseSsoAuthenticationService {

    protected static final String PROTOCOL_OAUTH2 = "oauth2";
    protected static final String PROTOCOL_SAML = "saml";
    protected static final String PROTOCOL_SAML2 = "saml2";
    protected static final String PROTOCOL_SAML2_0 = "saml2.0";

    protected final SsoConfigRepository ssoConfigRepository;

    protected BaseSsoAuthenticationService(SsoConfigRepository ssoConfigRepository) {
        this.ssoConfigRepository = ssoConfigRepository;
    }

    /**
     * Gets SSO configuration for a specific provider.
     * 
     * @param provider the provider name
     * @return the SSO configuration
     * @throws SsoConfigurationException if no configuration is found
     */
    protected SsoConfig getSsoConfig(String provider) throws SsoConfigurationException {
        return ssoConfigRepository.findFirstByProviderName(provider)
                .orElseThrow(() -> new SsoConfigurationException("No configuration found for provider: " + provider));
    }

    /**
     * Validates protocol-specific requirements based on the configured authentication protocol.
     * 
     * For OAuth 2.0: Requires redirectUrl (either in request or configuration)
     * For SAML 2.0: Requires certificate (in configuration) and SAML assertion (in request)
     * 
     * @param config the SSO configuration from database
     * @param request the authentication request
     * @throws SsoAuthenticationException if protocol requirements are not met
     */
    protected void validateProtocolRequirements(SsoConfig config, SsoAuthenticationRequest request) 
            throws SsoAuthenticationException {
        String authProtocol = config.getAuthProtocol();
        
        if (authProtocol == null || authProtocol.trim().isEmpty()) {
            log.warn("No authentication protocol specified in configuration. Defaulting to OAuth 2.0.");
            authProtocol = PROTOCOL_OAUTH2;
        }

        authProtocol = authProtocol.toLowerCase().trim();

        switch (authProtocol) {
            case PROTOCOL_OAUTH2, "oidc":
                // OAuth 2.0 / OpenID Connect requires redirectUrl
                if ((request.getRedirectUri() == null || request.getRedirectUri().trim().isEmpty()) 
                        && (config.getRedirectUrl() == null || config.getRedirectUrl().trim().isEmpty())) {
                    throw new SsoAuthenticationException(
                        "OAuth 2.0 protocol requires 'redirectUrl' to be provided in the request or configured in the database. " +
                        "Please provide redirectUrl in your authentication request or update the SSO configuration.");
                }
                // Certificate is not required for OAuth 2.0
                break;

            case PROTOCOL_SAML, PROTOCOL_SAML2, PROTOCOL_SAML2_0:
                // SAML 2.0 requires certificate in configuration
                if (config.getCertificate() == null || config.getCertificate().trim().isEmpty()) {
                    throw new SsoAuthenticationException(
                        "SAML 2.0 protocol requires 'certificate' to be configured in the database. " +
                        "Please update the SSO configuration with the SAML certificate.");
                }
                // SAML response should be provided in additionalParams
                // No additional validation needed here as it will be checked in handleSamlAuthentication
                break;

            default:
                throw new SsoAuthenticationException(
                    String.format("Unsupported authentication protocol: '%s'. Supported protocols: oauth2, oidc, saml, saml2", 
                    authProtocol));
        }
    }

    /**
     * Normalizes authentication protocol string.
     * 
     * @param authProtocol the protocol string
     * @return normalized protocol string (defaults to oauth2 if null/empty)
     */
    protected String normalizeAuthProtocol(String authProtocol) {
        if (authProtocol == null || authProtocol.trim().isEmpty()) {
            return PROTOCOL_OAUTH2;
        }
        return authProtocol.toLowerCase().trim();
    }

    /**
     * Checks if the protocol is SAML.
     * 
     * @param protocol the protocol string
     * @return true if SAML protocol
     */
    protected boolean isSamlProtocol(String protocol) {
        return protocol != null && (
            PROTOCOL_SAML.equals(protocol) || 
            PROTOCOL_SAML2.equals(protocol) || 
            PROTOCOL_SAML2_0.equals(protocol)
        );
    }
}

