package com.iqg.enplan.settings.configuration.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Set;

/**
 * DTO for SSO authentication responses.
 * Contains the authentication result including user information and tokens.
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@SuppressWarnings("java:S1068") // Keep fields for backward compatibility and serialization
public class SsoAuthenticationResponse {

    /**
     * Indicates whether the authentication was successful.
     */
    private boolean success;

    /**
     * The authenticated user's unique identifier from the SSO provider.
     */
    private String userId;

    /**
     * The authenticated user's email address.
     */
    private String email;

    /**
     * The authenticated user's display name.
     */
    private String displayName;

    /**
     * The authenticated user's first name.
     */
    private String firstName;

    /**
     * The authenticated user's last name.
     */
    private String lastName;

    /**
     * The authenticated user's profile picture URL.
     */
    private String profilePictureUrl;

    /**
     * The SSO provider that authenticated the user.
     */
    private String provider;

    /**
     * The access token issued by the SSO provider.
     */
    private String accessToken;

    /**
     * The ID token issued by the SSO provider (for OpenID Connect).
     */
    private String idToken;

    /**
     * The refresh token for obtaining new access tokens.
     */
    private String refreshToken;

    /**
     * The token type (usually "Bearer").
     */
    @Builder.Default
    private String tokenType = "Bearer";

    /**
     * The expiration time of the access token in seconds.
     */
    private Long expiresIn;

    /**
     * The timestamp when the access token expires.
     */
    private LocalDateTime accessTokenExpiresAt;

    /**
     * The timestamp when the refresh token expires (if applicable).
     */
    private LocalDateTime refreshTokenExpiresAt;

    /**
     * The scopes granted by the SSO provider.
     */
    private Set<String> grantedScopes;

    /**
     * The user's roles or groups from the SSO provider.
     */
    private Set<String> roles;

    /**
     * Additional claims or attributes from the SSO provider.
     */
    private Map<String, Object> additionalClaims;

    /**
     * The session ID for tracking the user's session.
     */
    private String sessionId;

    /**
     * The timestamp when the authentication occurred.
     */
    @Builder.Default
    private LocalDateTime authenticatedAt = LocalDateTime.now();

    /**
     * Error code if authentication failed.
     */
    private String errorCode;

    /**
     * Error message if authentication failed.
     */
    private String errorMessage;

    /**
     * Detailed error description if authentication failed.
     */
    private String errorDescription;

    /**
     * The organization or tenant ID (for enterprise SSO providers).
     */
    private String organizationId;

    /**
     * The organization or tenant name.
     */
    private String organizationName;

    /**
     * Indicates whether the user's email is verified.
     */
    @Builder.Default
    private boolean emailVerified = false;

    /**
     * Indicates whether multi-factor authentication was used.
     */
    @Builder.Default
    private boolean mfaEnabled = false;

    /**
     * The authentication method used (e.g., "password", "mfa", "biometric").
     */
    private String authenticationMethod;

    /**
     * The user's preferred language/locale.
     */
    private String locale;

    /**
     * The user's time zone.
     */
    private String timeZone;

    /**
     * Indicates whether this is the user's first login.
     */
    @Builder.Default
    private boolean firstLogin = false;

    /**
     * The URL where the user should be redirected after authentication.
     */
    private String redirectUrl;

    /**
     * Custom attributes specific to the application.
     */
    private Map<String, String> customAttributes;

    /**
     * Creates a failed authentication response with an error message.
     *
     * @param errorMessage the error message
     * @return a failed authentication response
     */
    public static SsoAuthenticationResponse failed(String errorMessage) {
        return SsoAuthenticationResponse.builder()
                .success(false)
                .errorMessage(errorMessage)
                .authenticatedAt(LocalDateTime.now())
                .build();
    }

    /**
     * Creates a failed authentication response with error details.
     *
     * @param errorCode the error code
     * @param errorMessage the error message
     * @param errorDescription the detailed error description
     * @return a failed authentication response
     */
    public static SsoAuthenticationResponse failed(String errorCode, String errorMessage, String errorDescription) {
        return SsoAuthenticationResponse.builder()
                .success(false)
                .errorCode(errorCode)
                .errorMessage(errorMessage)
                .errorDescription(errorDescription)
                .authenticatedAt(LocalDateTime.now())
                .build();
    }
}
