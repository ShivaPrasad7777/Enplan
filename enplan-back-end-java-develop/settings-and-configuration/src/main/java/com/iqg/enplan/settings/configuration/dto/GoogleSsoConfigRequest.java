package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for Google SSO configuration requests.
 * Google primarily supports OAuth 2.0 protocol.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("java:S1068") // DTO fields may be referenced by clients/serialization
public class GoogleSsoConfigRequest {

    /**
     * Authentication protocol: "oauth2" or "oidc"
     * Note: Google primarily supports OAuth 2.0/OIDC, not SAML
     */
    @NotBlank(message = "Authentication protocol is required")
    @Pattern(regexp = "^(oauth2|oidc)$", 
             message = "Authentication protocol must be oauth2 or oidc for Google")
    private String authProtocol;

    /**
     * Client ID (required for OAuth 2.0)
     * Format: xxxxxx-xxxxx.apps.googleusercontent.com
     */
    @NotBlank(message = "Client ID is required")
    private String clientId;

    /**
     * Client Secret (required for OAuth 2.0)
     */
    @NotBlank(message = "Client Secret is required")
    private String clientSecret;

    /**
     * Identity Provider URL
     * For Google OAuth: https://accounts.google.com/o/oauth2/v2/auth
     */
    @NotBlank(message = "IdP URL is required")
    private String idpUrl;

    /**
     * Redirect URI for OAuth 2.0 callback (required for OAuth 2.0)
     * Example: http://localhost:3000/auth/callback/google
     */
    @NotBlank(message = "Redirect URL is required")
    private String redirectUrl;

    /**
     * Tenant ID (optional for Google, primarily used for Microsoft)
     * Example: "12345678-1234-1234-1234-123456789012"
     */
    private String tenantId;
}

