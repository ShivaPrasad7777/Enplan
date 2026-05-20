package com.iqg.enplan.settings.configuration.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/**
 * DTO for Authenticator App configuration validation requests.
 * Used to validate Authenticator App provider configurations before attempting authentication.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AuthenticatorAppValidationRequest {

    /**
     * The provider ID (e.g., 1 for Microsoft).
     */
    @NotNull(message = "Provider ID is required")
    private Long providerId;

    /**
     * The client ID for the OAuth2 application.
     */
    @NotBlank(message = "Client ID is required")
    @Size(min = 10, max = 500, message = "Client ID must be between 10 and 500 characters")
    private String clientId;

    /**
     * The client secret for the OAuth2 application.
     * Should be handled securely and not logged.
     */
    @NotBlank(message = "Client Secret is required")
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
     */
    @NotBlank(message = "Redirect URL is required")
    @Pattern(regexp = "^https?://.*", message = "Redirect URL must be a valid HTTP/HTTPS URL")
    private String redirectUrl;

    /**
     * The tenant ID for Microsoft Azure AD or other providers that require tenant identification.
     * Optional - can be extracted from IdP URL if not provided.
     */
    @Size(max = 255, message = "Tenant ID must not exceed 255 characters")
    private String tenantId;

    /**
     * The authentication protocol to use (e.g., "oauth2", "oidc").
     */
    @NotBlank(message = "Authentication protocol is required")
    @Pattern(regexp = "^(oauth2|oidc)$",
             message = "Authentication protocol must be one of: oauth2, oidc")
    private String authProtocol;

    /**
     * The user email address for validation.
     * Used to test the configuration with a specific user.
     */
    @NotBlank(message = "User email is required")
    @Email(message = "User email must be a valid email address")
    private String userEmail;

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
     * Timeout for validation tests in seconds.
     */
    @Builder.Default
    private Integer validationTimeout = 30;
}

