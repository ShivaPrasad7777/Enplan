package com.iqg.enplan.settings.configuration.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.Map;

/**
 * DTO for SSO configuration validation requests.
 * Used to validate SSO provider configurations before attempting authentication.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("java:S1068") // Fields may be used in client requests and tests; keep for serialization
public class SsoValidationRequest {

    /**
     * The SSO provider name to validate (e.g., "microsoft", "google").
     */
    @NotBlank(message = "Provider is required")
    @Pattern(regexp = "^(microsoft|google|okta|auth0|custom)$",
             message = "Provider must be one of: microsoft, google, okta, auth0, custom")
    private String provider;

    /**
     * The client ID for the OAuth2 application.
     * Optional for SAML 2.0, required for OAuth 2.0.
     */
    @Size(min = 10, max = 500, message = "Client ID must be between 10 and 500 characters")
    private String clientId;

    /**
     * The client secret for the OAuth2 application.
     * Should be handled securely and not logged.
     * Optional for SAML 2.0, required for OAuth 2.0.
     */
    @Size(min = 10, max = 500, message = "Client secret must be between 10 and 500 characters")
    private String clientSecret;

    /**
     * The Identity Provider (IdP) URL or authorization endpoint.
     */
    @NotBlank(message = "IdP URL is required")
    @Pattern(regexp = "^https?://.*", message = "IdP URL must be a valid HTTP/HTTPS URL")
    private String idpUrl;

    /**
     * The redirect URI configured for the application.
     * Optional - only validated if provided and validateRedirectUri is true.
     */
    @Pattern(regexp = "^https?://.*", message = "Redirect URI must be a valid HTTP/HTTPS URL")
    private String redirectUri;

    /**
     * The token endpoint URL (if different from standard).
     */
    private String tokenEndpoint;

    /**
     * The user info endpoint URL (if different from standard).
     */
    private String userInfoEndpoint;

    /**
     * The JWT signing certificate or public key (for token validation).
     */
    private String certificate;

    /**
     * The tenant/directory ID for Microsoft Azure AD.
     */
    private String tenantId;

    /**
     * The domain restriction for Google Workspace.
     */
    private String domainRestriction;

    /**
     * The authentication protocol to use (e.g., "oauth2", "saml", "oidc").
     */
    @NotBlank(message = "Authentication protocol is required")
    @Pattern(regexp = "^(oauth2|saml|oidc)$",
             message = "Authentication protocol must be one of: oauth2, saml, oidc")
    private String authProtocol;

    /**
     * The scopes to request during authentication.
     */
    @Builder.Default
    private String scope = "openid profile email";

    /**
     * Whether to validate SSL certificates (should be true in production).
     */
    @Builder.Default
    private boolean validateSslCertificate = true;

    /**
     * Whether to test the connection to the IdP.
     */
    @Builder.Default
    private boolean testConnection = true;

    /**
     * Whether to validate the redirect URI against registered URIs.
     */
    @Builder.Default
    private boolean validateRedirectUri = true;

    /**
     * Whether to check if the provider endpoints are reachable.
     */
    @Builder.Default
    private boolean checkEndpointAvailability = true;

    /**
     * Additional configuration parameters specific to the provider.
     */
    private Map<String, String> additionalConfig;

    /**
     * The configuration ID if validating an existing configuration.
     */
    private Long configId;

    /**
     * Timeout for validation tests in seconds.
     */
    @Builder.Default
    private Integer validationTimeout = 30;

    /**
     * Whether to perform a full validation including test authentication.
     */
    @Builder.Default
    private boolean performFullValidation = false;

    /**
     * Test user credentials for full validation (if applicable).
     */
    private String testUsername;

    /**
     * Test user password for full validation (if applicable).
     */
    private String testPassword;

    /**
     * The expected issuer for token validation.
     */
    private String expectedIssuer;

    /**
     * The expected audience for token validation.
     */
    private String expectedAudience;

    /**
     * Custom validation rules as key-value pairs.
     */
    private Map<String, String> customValidationRules;
}
