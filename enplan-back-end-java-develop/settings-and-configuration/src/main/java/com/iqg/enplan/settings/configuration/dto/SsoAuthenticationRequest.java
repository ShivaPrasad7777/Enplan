package com.iqg.enplan.settings.configuration.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import java.util.Map;

/**
 * DTO for SSO authentication requests.
 * Contains the necessary information to authenticate a user through an SSO provider.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("java:S1068") // DTO fields used by controllers/clients; keep for serialization/back-compat
public class SsoAuthenticationRequest {

    /**
     * The SSO provider name (e.g., "microsoft", "google").
     * Must match a configured provider in the system.
     */
    @NotBlank(message = "Provider is required")
    @Pattern(regexp = "^(microsoft|google|okta|auth0|custom)$",
             message = "Provider must be one of: microsoft, google, okta, auth0, custom")
    private String provider;

    /**
     * The authorization code received from the OAuth2 provider.
     * Used in the authorization code flow.
     */
    private String authorizationCode;

    /**
     * The redirect URI that was used in the initial authorization request.
     * Must match the registered redirect URI for the application.
     * Optional - if not provided, will use the configured redirect URI from the SSO configuration.
     */
    private String redirectUri;

    /**
     * The state parameter for CSRF protection.
     * Should match the state sent in the initial authorization request.
     */
    private String state;

    /**
     * Username for direct authentication (if supported by the provider).
     * Used for password grant type or custom authentication flows.
     */
    private String username;

    /**
     * Password for direct authentication (if supported by the provider).
     * Used for password grant type or custom authentication flows.
     */
    private String password;

    /**
     * The ID token received from the provider (for implicit flow).
     */
    private String idToken;

    /**
     * The access token received from the provider (for implicit flow).
     */
    private String accessToken;

    /**
     * The refresh token for obtaining new access tokens.
     */
    private String refreshToken;

    /**
     * The grant type for the authentication request.
     * Common values: "authorization_code", "password", "refresh_token", "client_credentials"
     */
    @Builder.Default
    private String grantType = "authorization_code";

    /**
     * The scope of access requested.
     * Default includes basic profile and email access.
     */
    @Builder.Default
    private String scope = "openid profile email";

    /**
     * Nonce for additional security in OpenID Connect flows.
     */
    private String nonce;

    /**
     * Code verifier for PKCE (Proof Key for Code Exchange) flow.
     */
    private String codeVerifier;

    /**
     * Additional parameters that might be required by specific providers.
     */
    private Map<String, String> additionalParams;

    /**
     * The client ID for the application (if not using the default configured one).
     */
    private String clientId;

    /**
     * The client secret for the application (if not using the default configured one).
     * Should be handled securely and not logged.
     */
    private String clientSecret;

    /**
     * Indicates whether to remember the user's session.
     */
    @Builder.Default
    private boolean rememberMe = false;

    /**
     * The session timeout in seconds (if remember me is false).
     */
    @Builder.Default
    private Integer sessionTimeout = 3600; // 1 hour default

    /**
     * The IP address of the client making the request.
     * Used for additional security validation.
     */
    private String clientIpAddress;

    /**
     * The user agent of the client making the request.
     * Used for additional security validation.
     */
    private String userAgent;
}
