package com.iqg.enplan.settings.configuration.util;

import com.microsoft.aad.msal4j.ClientCredentialFactory;
import com.microsoft.aad.msal4j.ConfidentialClientApplication;

import java.net.MalformedURLException;
import java.util.Arrays;
import java.util.HashSet;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * Utility class for Microsoft authentication operations.
 * Reduces duplication across AuthenticatorAppConfigService and MicrosoftSsoAuthenticationService.
 */
public final class MicrosoftAuthenticationUtil {

    private static final String DEFAULT_SCOPE = "https://graph.microsoft.com/.default openid profile email";
    private static final String DEFAULT_SCOPE_FALLBACK = "openid profile email";

    private MicrosoftAuthenticationUtil() {
        // Utility class - prevent instantiation
    }

    /**
     * Extracts authorization code from URL format or returns plain code.
     * Handles both URL format (e.g., "?code=abc123&state=xyz") and plain code format.
     * 
     * @param authorizationCode the authorization code (may be in URL format or plain)
     * @return extracted authorization code, or null if input is null
     */
    public static String extractAuthorizationCode(String authorizationCode) {
        if (authorizationCode == null) {
            return null;
        }
        
        // Handle URL format: extract code from query parameter
        if (authorizationCode.contains("code=")) {
            String[] parts = authorizationCode.split("code=");
            if (parts.length > 1) {
                String code = parts[1];
                if (code.contains("&")) {
                    code = code.substring(0, code.indexOf("&"));
                }
                return code.trim();
            }
        }
        
        // Return as-is if it's already a plain code
        return authorizationCode.trim();
    }

    /**
     * Parses scope string into a Set of scope values.
     * Uses default scope if input is null or empty.
     * 
     * @param scope the scope string (space-separated)
     * @param useDefaultScope if true, uses DEFAULT_SCOPE; otherwise uses DEFAULT_SCOPE_FALLBACK
     * @return Set of scope strings
     */
    public static Set<String> parseScopes(String scope, boolean useDefaultScope) {
        if (scope == null || scope.trim().isEmpty()) {
            String defaultScope = useDefaultScope ? DEFAULT_SCOPE : DEFAULT_SCOPE_FALLBACK;
            return new HashSet<>(Arrays.asList(defaultScope.split("\\s+")));
        }
        return Arrays.stream(scope.trim().split("\\s+"))
                .collect(Collectors.toSet());
    }

    /**
     * Parses scope string into a Set of scope values using default scope.
     * 
     * @param scope the scope string (space-separated)
     * @return Set of scope strings
     */
    public static Set<String> parseScopes(String scope) {
        return parseScopes(scope, true);
    }

    /**
     * Builds a ConfidentialClientApplication for Microsoft authentication.
     * 
     * @param tenantId the tenant ID
     * @param clientId the client ID (from request or config)
     * @param requestClientId the client ID from request (may be null)
     * @param clientSecret the client secret (from request or config)
     * @param requestClientSecret the client secret from request (may be null)
     * @return ConfidentialClientApplication instance
     * @throws MalformedURLException if authority URL is invalid
     */
    public static ConfidentialClientApplication buildConfidentialClientApplication(
            String tenantId, String clientId, String requestClientId,
            String clientSecret, String requestClientSecret) throws MalformedURLException {
        
        String authority = "https://login.microsoftonline.com/" + tenantId;
        String finalClientId = requestClientId != null ? requestClientId : clientId;
        String finalClientSecret = requestClientSecret != null ? requestClientSecret : clientSecret;
        
        return ConfidentialClientApplication.builder(
                finalClientId,
                ClientCredentialFactory.createFromSecret(finalClientSecret))
                .authority(authority)
                .build();
    }
}

