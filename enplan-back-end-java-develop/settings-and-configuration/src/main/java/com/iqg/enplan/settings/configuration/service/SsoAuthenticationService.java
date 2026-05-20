package com.iqg.enplan.settings.configuration.service;

import com.iqg.enplan.settings.configuration.dto.SsoAuthenticationRequest;
import com.iqg.enplan.settings.configuration.dto.SsoAuthenticationResponse;
import com.iqg.enplan.settings.configuration.dto.SsoValidationRequest;
import com.iqg.enplan.settings.configuration.dto.SsoValidationResponse;
import com.iqg.enplan.settings.configuration.exception.SsoAuthenticationException;
import com.iqg.enplan.settings.configuration.exception.SsoConfigurationException;

/**
 * Service interface for handling SSO authentication operations.
 * Provides methods for validating SSO configurations and authenticating users
 * through various SSO providers (Microsoft, Google, etc.).
 */
public interface SsoAuthenticationService {

    /**
     * Validates SSO configuration for a specific provider.
     * This method checks if the provided configuration is valid and can be used for authentication.
     *
     * @param request the validation request containing provider details and configuration
     * @return validation response indicating whether the configuration is valid
     * @throws SsoConfigurationException if the configuration is invalid
     */
    SsoValidationResponse validateSsoConfiguration(SsoValidationRequest request) throws SsoConfigurationException;

    /**
     * Authenticates a user using SSO.
     * This method handles the authentication flow for the specified SSO provider.
     *
     * @param request the authentication request containing provider, credentials, and redirect info
     * @return authentication response with user details and tokens
     * @throws SsoAuthenticationException if authentication fails
     * @throws SsoConfigurationException if the SSO configuration is invalid
     */
    SsoAuthenticationResponse authenticate(SsoAuthenticationRequest request)
            throws SsoAuthenticationException, SsoConfigurationException;

    /**
     * Initiates the OAuth2/SAML authorization flow for a specific provider.
     * Returns the authorization URL where the user should be redirected.
     *
     * @param provider the SSO provider name (e.g., "microsoft", "google")
     * @param redirectUri the URI where the user will be redirected after authentication
     * @param state optional state parameter for security
     * @param protocol optional authentication protocol (e.g., "oauth2", "saml"). If null, uses the most recent config.
     * @return the authorization URL
     * @throws SsoConfigurationException if the provider configuration is not found or invalid
     */
    String getAuthorizationUrl(String provider, String redirectUri, String state, String protocol) throws SsoConfigurationException;
    
    /**
     * Initiates the OAuth2 authorization flow for a specific provider (backward compatibility).
     * Returns the authorization URL where the user should be redirected.
     *
     * @param provider the SSO provider name (e.g., "microsoft", "google")
     * @param redirectUri the URI where the user will be redirected after authentication
     * @param state optional state parameter for security
     * @return the authorization URL
     * @throws SsoConfigurationException if the provider configuration is not found or invalid
     */
    default String getAuthorizationUrl(String provider, String redirectUri, String state) throws SsoConfigurationException {
        return getAuthorizationUrl(provider, redirectUri, state, null);
    }

    /**
     * Handles the OAuth2 callback and exchanges the authorization code for tokens.
     *
     * @param provider the SSO provider name
     * @param code the authorization code received from the provider
     * @param state the state parameter for security validation
     * @param redirectUri the redirect URI used in the initial authorization request
     * @return authentication response with user details and tokens
     * @throws SsoAuthenticationException if the code exchange fails
     * @throws SsoConfigurationException if the provider configuration is invalid
     */
    SsoAuthenticationResponse handleOAuth2Callback(String provider, String code, String state, String redirectUri)
            throws SsoAuthenticationException, SsoConfigurationException;

    /**
     * Refreshes the access token using a refresh token.
     *
     * @param provider the SSO provider name
     * @param refreshToken the refresh token
     * @return new authentication response with refreshed tokens
     * @throws SsoAuthenticationException if token refresh fails
     */
    SsoAuthenticationResponse refreshToken(String provider, String refreshToken) throws SsoAuthenticationException;

    /**
     * Revokes the user's SSO session and tokens.
     *
     * @param provider the SSO provider name
     * @param accessToken the access token to revoke
     * @return true if revocation was successful, false otherwise
     */
    boolean revokeToken(String provider, String accessToken);

    /**
     * Validates an access token with the SSO provider.
     *
     * @param provider the SSO provider name
     * @param accessToken the access token to validate
     * @return true if the token is valid, false otherwise
     */
    boolean validateToken(String provider, String accessToken);
}
