package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO for Microsoft SSO configuration requests.
 * Supports both OAuth 2.0 and SAML 2.0 protocols.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("java:S1068") // DTO kept for serialization and configuration UI
public class MicrosoftSsoConfigRequest {

    /**
     * Authentication protocol: "oauth2" or "saml2"
     */
    @NotBlank(message = "Authentication protocol is required")
    @Pattern(regexp = "^(oauth2|saml2|saml|oidc)$", 
             message = "Authentication protocol must be one of: oauth2, saml2, saml, oidc")
    private String authProtocol;

    /**
     * Client ID (required for OAuth 2.0)
     */
    private String clientId;

    /**
     * Client Secret (required for OAuth 2.0)
     */
    private String clientSecret;

    /**
     * Identity Provider URL
     * For OAuth: https://login.microsoftonline.com/{tenant-id}
     * For SAML: https://launcher.myapps.microsoft.com/api/signin/{app-id}?tenantId={tenant-id}
     */
    @NotBlank(message = "IdP URL is required")
    private String idpUrl;

    /**
     * Certificate in PEM format (required for SAML 2.0)
     * Should include -----BEGIN CERTIFICATE----- and -----END CERTIFICATE-----
     */
    private String certificate;

    /**
     * Redirect URI for OAuth 2.0 callback (required for OAuth 2.0)
     */
    private String redirectUrl;

    /**
     * Tenant ID for Microsoft Azure AD
     * Example: "12345678-1234-1234-1234-123456789012"
     */
    private String tenantId;
}

