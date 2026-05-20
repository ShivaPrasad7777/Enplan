package com.iqg.enplan.settings.configuration.service.impl;

import com.google.api.client.googleapis.auth.oauth2.*;
import com.google.api.client.googleapis.javanet.GoogleNetHttpTransport;
import com.google.api.client.http.HttpTransport;
import com.google.api.client.json.JsonFactory;
import com.google.api.client.json.gson.GsonFactory;
import com.iqg.enplan.settings.configuration.dto.*;
import com.iqg.enplan.settings.configuration.exception.SsoAuthenticationException;
import com.iqg.enplan.settings.configuration.exception.SsoConfigurationException;
import com.iqg.enplan.settings.configuration.model.SsoConfig;
import com.iqg.enplan.settings.configuration.repository.SsoConfigRepository;
import com.iqg.enplan.settings.configuration.service.SsoAuthenticationService;
import com.iqg.enplan.settings.configuration.util.SamlUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.security.GeneralSecurityException;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Implementation of SSO authentication for Google.
 * Handles OAuth2/OpenID Connect authentication flow with Google identity platform.
 */
@Slf4j
@Service("googleSsoAuthenticationService")
public class GoogleSsoAuthenticationService extends BaseSsoAuthenticationService implements SsoAuthenticationService {

    private static final String GOOGLE_AUTHORIZATION_URL = "https://accounts.google.com/o/oauth2/v2/auth";
    private static final String GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";
    private static final String GOOGLE_USERINFO_URL = "https://www.googleapis.com/oauth2/v1/userinfo";
    private static final String GOOGLE_REVOKE_URL = "https://oauth2.googleapis.com/revoke";
    private static final String GOOGLE_TOKEN_INFO_URL = "https://oauth2.googleapis.com/tokeninfo";
    private static final String DEFAULT_SCOPE = "openid profile email";
    private static final String PROVIDER_GOOGLE = "google";
    private static final String CHARSET_UTF8 = "UTF-8";
    private static final String ERROR_KEY_CONNECTION = "connection";

    public GoogleSsoAuthenticationService(SsoConfigRepository ssoConfigRepository) {
        super(ssoConfigRepository);
    }
    private final HttpClient httpClient = HttpClient.newHttpClient();
    private final JsonFactory jsonFactory = GsonFactory.getDefaultInstance();

    @Override
    public SsoValidationResponse validateSsoConfiguration(SsoValidationRequest request) throws SsoConfigurationException {
        log.info("Validating Google SSO configuration");

        SsoValidationResponse response = SsoValidationResponse.builder()
                .provider(PROVIDER_GOOGLE)
                .validatedAt(LocalDateTime.now())
                .build();

        List<SsoValidationResponse.ValidationCheck> checks = new ArrayList<>();

        // Validate client ID format (Google client IDs usually end with .apps.googleusercontent.com)
        if (!request.getClientId().endsWith(".apps.googleusercontent.com")) {
            response.addWarning("clientId", "UNUSUAL_CLIENT_ID",
                    "Client ID doesn't match typical Google format",
                    "Ensure the client ID is from Google Cloud Console");
        } else {
            checks.add(SsoValidationResponse.ValidationCheck.builder()
                    .checkName("Client ID Format")
                    .passed(true)
                    .message("Client ID matches Google format")
                    .build());
        }

        // Domain restriction validation removed - field no longer exists in sso_config table
        // If domain restriction is needed, it should be handled at application level

        // Validate redirect URI (only if provided and validation is enabled)
        if (request.isValidateRedirectUri() && request.getRedirectUri() != null && !request.getRedirectUri().trim().isEmpty() 
                && !request.getRedirectUri().startsWith("https://") && !request.getRedirectUri().startsWith("http://localhost")) {
            response.addWarning("redirectUri", "INSECURE_REDIRECT_URI",
                    "Redirect URI should use HTTPS in production",
                    "Use HTTPS for production deployments");
        }

        // Test connection to Google OAuth endpoints if requested
        if (request.isTestConnection()) {
            testGoogleOAuthEndpoints(response, checks);
        }

        // Validate scopes
        validateScopes(request.getScope(), response, checks);

        // Server-side validation: Try to validate client credentials with Google
        if (request.getClientId() != null && request.getClientSecret() != null) {
            boolean credentialsValid = validateGoogleCredentials(request.getClientId(), request.getClientSecret());
            if (credentialsValid) {
                checks.add(SsoValidationResponse.ValidationCheck.builder()
                        .checkName("Google Credentials Validation")
                        .passed(true)
                        .message("Client ID and Secret are valid (verified with Google servers)")
                        .build());
            } else {
                response.addError("credentials", "INVALID_CREDENTIALS",
                        "Client ID and/or Secret are invalid (verified with Google servers)");
            }
        }

        response.setValidationChecks(checks);
        response.setMessage(response.isValid() ?
            "Google SSO configuration is valid" :
            "Google SSO configuration validation failed");

        return response;
    }

    @Override
    public SsoAuthenticationResponse authenticate(SsoAuthenticationRequest request)
            throws SsoAuthenticationException, SsoConfigurationException {

        log.info("Authenticating user with Google SSO");

        try {
            // Get SSO configuration
            SsoConfig config = getSsoConfig(PROVIDER_GOOGLE);

            // Validate protocol-specific requirements
            validateProtocolRequirements(config, request);

            // Route to appropriate handler based on authentication protocol
            String authProtocol = normalizeAuthProtocol(config.getAuthProtocol());

            if (isSamlProtocol(authProtocol)) {
                // Handle SAML 2.0 authentication
                return handleSamlAuthentication(request, config);
            } else {
                // Handle OAuth 2.0 / OpenID Connect authentication
                // Build HTTP transport
                HttpTransport httpTransport = GoogleNetHttpTransport.newTrustedTransport();

                // Use provided client credentials or fall back to configured ones
                String clientId = request.getClientId() != null ? request.getClientId() : extractClientId(config);
                String clientSecret = request.getClientSecret() != null ? request.getClientSecret() : config.getClientSecret();

                if (request.getAuthorizationCode() != null) {
                    // Authorization code flow
                    return handleAuthorizationCodeFlow(httpTransport, request, clientId, clientSecret);
                } else if (request.getIdToken() != null) {
                    // ID token verification
                    return handleIdTokenVerification(httpTransport, request, clientId);
                } else if (request.getRefreshToken() != null) {
                    // Refresh token flow
                    return handleRefreshTokenFlow(httpTransport, request, clientId, clientSecret);
                } else {
                    throw new SsoAuthenticationException("No authorization code, ID token, or refresh token provided");
                }
            }

        } catch (GeneralSecurityException | IOException e) {
            log.error("Google SSO authentication failed", e);
            throw new SsoAuthenticationException("Authentication failed: " + e.getMessage(), e);
        }
    }

    @Override
    public String getAuthorizationUrl(String provider, String redirectUri, String state, String protocol)
            throws SsoConfigurationException {
        
        // Google only supports OAuth 2.0, so protocol parameter is ignored
        // But we keep it for interface compatibility
        if (protocol != null && !protocol.trim().isEmpty() && 
            !PROTOCOL_OAUTH2.equalsIgnoreCase(protocol) && !"oidc".equalsIgnoreCase(protocol)) {
            throw new SsoConfigurationException(
                String.format("Google SSO only supports OAuth 2.0 protocol. Requested protocol: %s", protocol));
        }

        SsoConfig config = getSsoConfig(PROVIDER_GOOGLE);
        String clientId = extractClientId(config);

        // Use provided redirectUri or fall back to configured one from database
        String finalRedirectUri = redirectUri;
        if (finalRedirectUri == null || finalRedirectUri.trim().isEmpty()) {
            if (config.getRedirectUrl() == null || config.getRedirectUrl().trim().isEmpty()) {
                throw new SsoConfigurationException(
                    "Redirect URI is required but not provided in request or configuration. " +
                    "Please provide redirectUri in the request body or update the SSO configuration.");
            }
            finalRedirectUri = config.getRedirectUrl();
            log.debug("Using configured redirect URI from database: {}", finalRedirectUri);
        }

        StringBuilder urlBuilder = new StringBuilder(GOOGLE_AUTHORIZATION_URL);
        urlBuilder.append("?client_id=").append(clientId)
                .append("&redirect_uri=").append(finalRedirectUri)
                .append("&response_type=code")
                .append("&scope=").append(DEFAULT_SCOPE)
                .append("&access_type=offline")
                .append("&prompt=consent");

        if (state != null) {
            urlBuilder.append("&state=").append(state);
        }

        // Domain restriction removed - field no longer exists in sso_config table
        // If needed, domain restriction can be passed via request parameters

        log.info("Generated Google OAuth 2.0 authorization URL with redirect URI: {}", finalRedirectUri);
        return urlBuilder.toString();
    }

    @Override
    public SsoAuthenticationResponse handleOAuth2Callback(String provider, String code, String state, String redirectUri)
            throws SsoAuthenticationException, SsoConfigurationException {

        SsoAuthenticationRequest request = SsoAuthenticationRequest.builder()
                .provider(PROVIDER_GOOGLE)
                .authorizationCode(code)
                .redirectUri(redirectUri)
                .state(state)
                .build();

        return authenticate(request);
    }

    @Override
    public SsoAuthenticationResponse refreshToken(String provider, String refreshToken)
            throws SsoAuthenticationException {

        SsoAuthenticationRequest request = SsoAuthenticationRequest.builder()
                .provider(PROVIDER_GOOGLE)
                .refreshToken(refreshToken)
                .build();

        try {
            return authenticate(request);
        } catch (SsoConfigurationException e) {
            throw new SsoAuthenticationException("Failed to refresh token: " + e.getMessage(), e);
        }
    }

    @Override
    public boolean revokeToken(String provider, String accessToken) {
        try {
            String revokeUrl = GOOGLE_REVOKE_URL + "?token=" + accessToken;
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(revokeUrl))
                    .POST(HttpRequest.BodyPublishers.noBody())
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            return response.statusCode() == 200;

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("Interrupted while revoking Google token", e);
            return false;
        } catch (Exception e) {
            log.error("Failed to revoke Google token", e);
            return false;
        }
    }

    @Override
    public boolean validateToken(String provider, String accessToken) {
        try {
            String tokenInfoUrl = GOOGLE_TOKEN_INFO_URL + "?access_token=" + accessToken;
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(tokenInfoUrl))
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            return response.statusCode() == 200;

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("Interrupted while validating Google token", e);
            return false;
        } catch (Exception e) {
            log.error("Failed to validate Google token", e);
            return false;
        }
    }


    /**
     * Handles SAML 2.0 authentication flow.
     * Parses and validates SAML response, then extracts user information.
     *
     * @param request the authentication request containing SAML response
     * @param config the SSO configuration
     * @return authentication response with user details
     * @throws SsoAuthenticationException if SAML processing fails
     */
    private SsoAuthenticationResponse handleSamlAuthentication(
            SsoAuthenticationRequest request, SsoConfig config) throws SsoAuthenticationException {

        try {
            log.info("Processing SAML 2.0 authentication for Google");

            // Extract SAML response from request
            String samlResponseBase64 = null;
            if (request.getAdditionalParams() != null) {
                samlResponseBase64 = request.getAdditionalParams().get("SAMLResponse");
                if (samlResponseBase64 == null) {
                    samlResponseBase64 = request.getAdditionalParams().get("samlResponse");
                }
            }

            if (samlResponseBase64 == null || samlResponseBase64.trim().isEmpty()) {
                throw new SsoAuthenticationException(
                    "SAML response is required. Please provide 'SAMLResponse' in additionalParams. " +
                    "The SAML response should be base64-encoded.");
            }

            // Get certificate from configuration
            String certificate = config.getCertificate();
            if (certificate == null || certificate.trim().isEmpty()) {
                throw new SsoAuthenticationException(
                    "Certificate is required for SAML 2.0 authentication but not configured in database");
            }

            // Parse and validate SAML response
            Map<String, Object> userInfo = SamlUtil.parseSamlResponse(samlResponseBase64, certificate);

            if (userInfo.isEmpty()) {
                throw new SsoAuthenticationException("Failed to extract user information from SAML response");
            }

            // Build authentication response
            LocalDateTime authenticatedAt = LocalDateTime.now();
            LocalDateTime expiresAt = authenticatedAt.plusHours(1); // Default 1 hour expiration

            SsoAuthenticationResponse.SsoAuthenticationResponseBuilder responseBuilder =
                SsoAuthenticationResponse.builder()
                    .success(true)
                    .provider(PROVIDER_GOOGLE)
                    .tokenType("SAML")
                    .expiresIn(3600L)
                    .accessTokenExpiresAt(expiresAt)
                    .authenticatedAt(authenticatedAt)
                    .emailVerified(true)
                    .grantedScopes(new HashSet<>())
                    .additionalClaims(userInfo);

            // Extract user information
            String userId = (String) userInfo.getOrDefault("userId", userInfo.getOrDefault("nameId", null));
            String email = (String) userInfo.getOrDefault("email", 
                userInfo.getOrDefault("userPrincipalName", userInfo.getOrDefault("nameId", null)));
            String displayName = (String) userInfo.getOrDefault("displayName", 
                userInfo.getOrDefault("name", null));
            String firstName = (String) userInfo.getOrDefault("firstName", 
                userInfo.getOrDefault("givenName", null));
            String lastName = (String) userInfo.getOrDefault("lastName", 
                userInfo.getOrDefault("surname", null));

            if (userId != null) responseBuilder.userId(userId);
            if (email != null) responseBuilder.email(email);
            if (displayName != null) responseBuilder.displayName(displayName);
            if (firstName != null) responseBuilder.firstName(firstName);
            if (lastName != null) responseBuilder.lastName(lastName);

            log.info("SAML 2.0 authentication successful for user: {}", email);

            return responseBuilder.build();

        } catch (SsoAuthenticationException e) {
            throw e;
        } catch (Exception e) {
            log.error("SAML 2.0 authentication failed", e);
            throw new SsoAuthenticationException("SAML authentication failed: " + e.getMessage(), e);
        }
    }

    private SsoAuthenticationResponse handleAuthorizationCodeFlow(
            HttpTransport httpTransport,
            SsoAuthenticationRequest request,
            String clientId,
            String clientSecret) throws IOException {

        try {
            // Extract authorization code - handle both URL format and plain code
            String rawCode = request.getAuthorizationCode();
            String authorizationCode = extractAuthorizationCode(rawCode);
            
            if (authorizationCode == null || authorizationCode.trim().isEmpty()) {
                throw new SsoAuthenticationException("Authorization code is required but was not found");
            }

            log.info("Exchanging authorization code for tokens");
            log.debug("Raw authorization code (first 30 chars): {}", 
                     rawCode != null && rawCode.length() > 30 ? rawCode.substring(0, 30) + "..." : rawCode);
            log.debug("Extracted authorization code (first 30 chars): {}", 
                     authorizationCode.length() > 30 ? authorizationCode.substring(0, 30) + "..." : authorizationCode);
            log.debug("Authorization code length: {}", authorizationCode.length());

            GoogleAuthorizationCodeTokenRequest tokenRequest = new GoogleAuthorizationCodeTokenRequest(
                    httpTransport,
                    jsonFactory,
                    GOOGLE_TOKEN_URL,
                    clientId,
                    clientSecret,
                    authorizationCode,
                    request.getRedirectUri());

            GoogleTokenResponse tokenResponse = tokenRequest.execute();

            // Get user info
            Userinfo userinfo = getUserInfo(tokenResponse.getAccessToken());

            return buildAuthenticationResponse(tokenResponse, userinfo, PROVIDER_GOOGLE);

        } catch (com.google.api.client.auth.oauth2.TokenResponseException e) {
            log.error("Google OAuth token exchange failed: {}", e.getMessage(), e);
            String errorDetails = e.getDetails() != null ? e.getDetails().getErrorDescription() : e.getMessage();
            String detailedError = String.format(
                "Failed to exchange authorization code with Google. Error: %s. " +
                "Common causes: 1) Redirect URI mismatch - ensure redirectUri in request matches exactly what was used to get the code. " +
                "2) Code expired or already used - get a fresh code. " +
                "3) Invalid client credentials - verify Client ID and Secret in database. " +
                "4) Code format incorrect - ensure complete code. " +
                "Redirect URI used: %s. " +
                "Error details: %s",
                e.getDetails() != null ? e.getDetails().getError() : "UNKNOWN_ERROR",
                request.getRedirectUri(),
                errorDetails != null ? errorDetails : e.getMessage());
            throw new SsoAuthenticationException(detailedError, e);
        } catch (IOException e) {
            log.error("Authorization code flow failed: {}", e.getMessage(), e);
            String detailedError = String.format(
                "Failed to exchange authorization code. Error: %s. " +
                "Please verify: 1) Redirect URI matches exactly (used: %s). " +
                "2) Authorization code is fresh and complete. " +
                "3) Client ID and Secret are correct in database.",
                e.getMessage(),
                request.getRedirectUri());
            throw new SsoAuthenticationException(detailedError, e);
        }
    }

    private SsoAuthenticationResponse handleIdTokenVerification(
            HttpTransport httpTransport,
            SsoAuthenticationRequest request,
            String clientId) throws GeneralSecurityException, IOException {

        GoogleIdTokenVerifier verifier = new GoogleIdTokenVerifier.Builder(httpTransport, jsonFactory)
                .setAudience(Collections.singletonList(clientId))
                .build();

        GoogleIdToken idToken = verifier.verify(request.getIdToken());
        if (idToken != null) {
            GoogleIdToken.Payload payload = idToken.getPayload();

            return SsoAuthenticationResponse.builder()
                    .success(true)
                    .provider(PROVIDER_GOOGLE)
                    .idToken(request.getIdToken())
                    .userId(payload.getSubject())
                    .email(payload.getEmail())
                    .emailVerified(payload.getEmailVerified())
                    .displayName((String) payload.get("name"))
                    .firstName((String) payload.get("given_name"))
                    .lastName((String) payload.get("family_name"))
                    .profilePictureUrl((String) payload.get("picture"))
                    .locale((String) payload.get("locale"))
                    .authenticatedAt(LocalDateTime.now())
                    .build();
        } else {
            throw new SsoAuthenticationException("Invalid ID token");
        }
    }

    private SsoAuthenticationResponse handleRefreshTokenFlow(
            HttpTransport httpTransport,
            SsoAuthenticationRequest request,
            String clientId,
            String clientSecret) throws IOException {

        try {
            GoogleRefreshTokenRequest tokenRequest = new GoogleRefreshTokenRequest(
                    httpTransport,
                    jsonFactory,
                    request.getRefreshToken(),
                    clientId,
                    clientSecret);

            GoogleTokenResponse tokenResponse = tokenRequest.execute();

            // Get user info with new access token
            Userinfo userinfo = getUserInfo(tokenResponse.getAccessToken());

            return buildAuthenticationResponse(tokenResponse, userinfo, PROVIDER_GOOGLE);

        } catch (IOException e) {
            log.error("Refresh token flow failed", e);
            throw new SsoAuthenticationException("Failed to refresh token", e);
        }
    }

    private Userinfo getUserInfo(String accessToken) throws IOException {
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(GOOGLE_USERINFO_URL))
                .header("Authorization", "Bearer " + accessToken)
                .GET()
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            if (response.statusCode() == 200) {
                // Parse JSON response to Userinfo object
                return parseUserInfo(response.body());
            } else {
                throw new IOException("Failed to get user info: HTTP " + response.statusCode());
            }
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IOException("Interrupted while getting user info", e);
        }
    }

    private Userinfo parseUserInfo(String json) {
        // Simple parsing - in production, use a proper JSON parser
        Userinfo userinfo = new Userinfo();

        // Extract values from JSON
        userinfo.id = extractJsonValue(json, "id");
        userinfo.email = extractJsonValue(json, "email");
        userinfo.name = extractJsonValue(json, "name");
        userinfo.givenName = extractJsonValue(json, "given_name");
        userinfo.familyName = extractJsonValue(json, "family_name");
        userinfo.picture = extractJsonValue(json, "picture");
        userinfo.locale = extractJsonValue(json, "locale");
        userinfo.verifiedEmail = Boolean.parseBoolean(extractJsonValue(json, "verified_email"));

        return userinfo;
    }

    private String extractJsonValue(String json, String key) {
        String searchKey = "\"" + key + "\":";
        int startIndex = json.indexOf(searchKey);
        if (startIndex == -1) return null;

        startIndex += searchKey.length();

        // Skip whitespace
        while (startIndex < json.length() && Character.isWhitespace(json.charAt(startIndex))) {
            startIndex++;
        }

        if (json.charAt(startIndex) == '"') {
            // String value
            startIndex++;
            int endIndex = json.indexOf('"', startIndex);
            return json.substring(startIndex, endIndex);
        } else {
            // Non-string value
            int endIndex = startIndex;
            while (endIndex < json.length() &&
                   json.charAt(endIndex) != ',' &&
                   json.charAt(endIndex) != '}') {
                endIndex++;
            }
            return json.substring(startIndex, endIndex).trim();
        }
    }

    private SsoAuthenticationResponse buildAuthenticationResponse(
            GoogleTokenResponse tokenResponse,
            Userinfo userinfo,
            String provider) {

        return SsoAuthenticationResponse.builder()
                .success(true)
                .provider(provider)
                .accessToken(tokenResponse.getAccessToken())
                .idToken(tokenResponse.getIdToken())
                .refreshToken(tokenResponse.getRefreshToken())
                .tokenType(tokenResponse.getTokenType())
                .userId(userinfo.id)
                .email(userinfo.email)
                .emailVerified(userinfo.verifiedEmail)
                .displayName(userinfo.name)
                .firstName(userinfo.givenName)
                .lastName(userinfo.familyName)
                .profilePictureUrl(userinfo.picture)
                .locale(userinfo.locale)
                .expiresIn(tokenResponse.getExpiresInSeconds())
                .accessTokenExpiresAt(LocalDateTime.now().plusSeconds(tokenResponse.getExpiresInSeconds()))
                .authenticatedAt(LocalDateTime.now())
                .build();
    }

    /**
     * Extracts the authorization code from the request.
     * If a full URL or query string is provided, extracts the 'code' parameter.
     * If a plain code is provided, returns it as-is.
     * Handles URL-encoded values.
     */
    private String extractAuthorizationCode(String authorizationCodeInput) {
        if (authorizationCodeInput == null || authorizationCodeInput.trim().isEmpty()) {
            return null;
        }

        String trimmed = authorizationCodeInput.trim();

        // If it looks like a URL, extract the code parameter
        if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
            return extractCodeFromUrl(trimmed);
        }

        // If it looks like a query string (contains & or starts with URL-encoded code format)
        if (trimmed.contains("&") || trimmed.contains("scope=") || trimmed.contains("authuser=")) {
            String code = extractCodeFromQueryString(trimmed);
            if (code != null) {
                return code;
            }
        }

        // Check if it's a URL-encoded plain code (contains %2F or other URL-encoded characters)
        if ((trimmed.contains("%2F") || trimmed.contains("%")) && 
            (trimmed.matches("^\\d+%2F.*") || trimmed.matches("^\\d+%.*"))) {
            String decoded = decodeUrlValue(trimmed);
            if (!decoded.equals(trimmed)) {
                log.debug("Decoded URL-encoded authorization code");
            }
            return decoded;
        }
        
        // Return as-is if it's already a plain code (decoded or doesn't need decoding)
        return trimmed;
    }
    
    private String extractCodeFromUrl(String trimmed) {
        try {
            URI uri = URI.create(trimmed);
            
            // Check if this is an authorization URL (not a callback URL)
            String path = uri.getPath();
            if (path != null && path.contains("/authorize")) {
                throw new SsoAuthenticationException("""
                    You provided the authorization URL instead of the authorization code.
                    Please follow these steps:
                    1. Open the authorization URL in a browser
                    2. Log in with your Google account
                    3. After redirect, copy the 'code' parameter from the callback URL
                    4. Use that code value (not the full URL) as the authorizationCode""");
            }
            
            // Extract code from query parameters or fragment
            String code = extractCodeFromQuery(uri.getQuery());
            if (code != null) {
                return code;
            }
            
            code = extractCodeFromQuery(uri.getFragment());
            if (code != null) {
                return code;
            }
            
            throw new SsoAuthenticationException(
                "The provided URL does not contain an authorization code. " +
                "Make sure you're using the callback URL with the 'code' parameter.");
                
        } catch (SsoAuthenticationException e) {
            throw e; // Re-throw our custom exceptions
        } catch (Exception e) {
            log.warn("Failed to parse authorization code URL: {}", trimmed, e);
            throw new SsoAuthenticationException(
                "Failed to extract authorization code from URL: " + e.getMessage(), e);
        }
    }
    
    private String extractCodeFromQuery(String query) {
        if (query == null) {
            return null;
        }
        String[] params = query.split("&");
        for (String param : params) {
            String[] keyValue = param.split("=", 2);
            if (keyValue.length == 2 && "code".equals(keyValue[0])) {
                return decodeUrlValue(keyValue[1]);
            }
        }
        return null;
    }
    
    private String extractCodeFromQueryString(String trimmed) {
        try {
            // First, try to find code= parameter in query string
            String[] params = trimmed.split("&");
            for (String param : params) {
                String[] keyValue = param.split("=", 2);
                if (keyValue.length == 2 && "code".equals(keyValue[0])) {
                    String decoded = decodeUrlValue(keyValue[1]);
                    log.debug("Extracted authorization code from query string (code= parameter)");
                    return decoded;
                }
            }
            
            // If code= parameter not found, check if it starts with code-like pattern
            if (trimmed.contains("&")) {
                int firstAmpersand = trimmed.indexOf('&');
                if (firstAmpersand > 0) {
                    String codePart = trimmed.substring(0, firstAmpersand);
                    if (isCodeLikePattern(codePart)) {
                        String decoded = decodeUrlValue(codePart);
                        log.debug("Extracted authorization code from query string (code at start, extracted before &): {}", 
                                 decoded.substring(0, Math.min(20, decoded.length())) + "...");
                        return decoded;
                    }
                }
            }
            
            log.warn("Query string format detected but could not extract code. Using value as-is.");
        } catch (Exception e) {
            log.warn("Failed to parse query string format: {}", trimmed, e);
        }
        return null;
    }
    
    private boolean isCodeLikePattern(String codePart) {
        // Check for decoded format: starts with digit and /
        if (codePart.matches("^\\d+/.*")) {
            return true;
        }
        // Check for URL-encoded format: starts with digit and %2F or any pattern starting with digit and %
        return codePart.startsWith("4%2F") || codePart.startsWith("5%2F") || 
               codePart.startsWith("6%2F") || codePart.startsWith("7%2F") ||
               codePart.startsWith("8%2F") || codePart.startsWith("9%2F") ||
               codePart.matches("^\\d+%2F.*") || codePart.matches("^\\d+%.*");
    }

    private String extractClientId(SsoConfig config) {
        return config.getClientId();
    }

    private void testGoogleOAuthEndpoints(SsoValidationResponse response,
                                         List<SsoValidationResponse.ValidationCheck> checks) {
        try {
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://accounts.google.com/.well-known/openid-configuration"))
                    .GET()
                    .build();

            HttpResponse<String> httpResponse = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (httpResponse.statusCode() == 200) {
                checks.add(SsoValidationResponse.ValidationCheck.builder()
                        .checkName("Google OAuth Endpoint Connection")
                        .passed(true)
                        .message("Successfully connected to Google OAuth endpoints")
                        .build());
            } else {
                response.addError(ERROR_KEY_CONNECTION, "OAUTH_CONNECTION_FAILED",
                        "Failed to connect to Google OAuth: HTTP " + httpResponse.statusCode());
            }

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            response.addError(ERROR_KEY_CONNECTION, "OAUTH_CONNECTION_ERROR",
                    "Interrupted while connecting to Google OAuth: " + e.getMessage());
        } catch (Exception e) {
            response.addError(ERROR_KEY_CONNECTION, "OAUTH_CONNECTION_ERROR",
                    "Error connecting to Google OAuth: " + e.getMessage());
        }
    }

    private void validateScopes(String scopes, SsoValidationResponse response,
                               List<SsoValidationResponse.ValidationCheck> checks) {
        if (scopes == null || scopes.isEmpty()) {
            response.addWarning("scope", "NO_SCOPES",
                    "No scopes specified, will use default scopes",
                    "Consider specifying required scopes explicitly");
            return;
        }

        Set<String> scopeSet = Arrays.stream(scopes.split("\\s+"))
                .collect(Collectors.toSet());

        if (!scopeSet.contains("openid")) {
            response.addWarning("scope", "MISSING_OPENID",
                    "OpenID scope not included",
                    "Add 'openid' scope for OpenID Connect compliance");
        }

        checks.add(SsoValidationResponse.ValidationCheck.builder()
                .checkName("Scope Validation")
                .passed(true)
                .message("Scopes validated: " + scopes)
                .build());
    }

    /**
     * Validates Google OAuth credentials by attempting to exchange a dummy authorization code.
     * This makes an actual API call to Google's token endpoint to verify credentials.
     * 
     * @param clientId Google Client ID
     * @param clientSecret Google Client Secret
     * @return true if credentials are valid, false otherwise
     */
    private boolean validateGoogleCredentials(String clientId, String clientSecret) {
        try {
            // Try to exchange a dummy authorization code with Google
            // If credentials are invalid, we'll get "invalid_client" error
            // If credentials are valid but code is invalid, we'll get "invalid_grant" error
            String tokenUrl = GOOGLE_TOKEN_URL;
            
            String requestBody = "code=DUMMY_CODE_FOR_VALIDATION" +
                    "&client_id=" + java.net.URLEncoder.encode(clientId, CHARSET_UTF8) +
                    "&client_secret=" + java.net.URLEncoder.encode(clientSecret, CHARSET_UTF8) +
                    "&redirect_uri=http://localhost" +
                    "&grant_type=authorization_code";
            
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(tokenUrl))
                    .header("Content-Type", "application/x-www-form-urlencoded")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();
            
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            String responseBody = response.body();
            int statusCode = response.statusCode();
            
            // Check HTTP status code first
            if (statusCode == 401 || statusCode == 403) {
                log.error("Google credentials validation failed: Unauthorized/Forbidden (HTTP {})", statusCode);
                return false;
            }
            
            // Parse response body
            return parseValidationResponse(responseBody, statusCode);
            
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("Interrupted while validating Google credentials", e);
            return false;
        } catch (Exception e) {
            log.error("Google credentials validation failed: {}", e.getMessage());
            return false;
        }
    }

    // Simple inner class to hold user info
    private static class Userinfo {
        String id;
        String email;
        boolean verifiedEmail;
        String name;
        String givenName;
        String familyName;
        String picture;
        String locale;
    }

    private boolean parseValidationResponse(String responseBody, int statusCode) {
        if (responseBody == null) {
            log.warn("Google credentials validation: Null response body. Assuming invalid credentials to be safe.");
            return false;
        }
        
        String lowerResponseBody = responseBody.toLowerCase();
        
        // If we get "invalid_client", credentials are invalid
        if (lowerResponseBody.contains("\"error\":\"invalid_client\"") ||
            lowerResponseBody.contains("invalid_client") ||
            lowerResponseBody.contains("unauthorized_client")) {
            log.error("Google credentials validation failed: Invalid client credentials");
            return false;
        }
        
        // If we get "invalid_grant", credentials are valid (expected for dummy code)
        // This means Google accepted our credentials but rejected the dummy code
        if (lowerResponseBody.contains("\"error\":\"invalid_grant\"") ||
            lowerResponseBody.contains("invalid_grant")) {
            log.info("Google credentials validated successfully - client credentials are valid (invalid_grant expected for dummy code)");
            return true;
        }
        
        // Check for other authentication-related errors
        if (lowerResponseBody.contains("invalid_request") && 
            (lowerResponseBody.contains("client") || lowerResponseBody.contains("secret"))) {
            log.error("Google credentials validation failed: Invalid client credentials in request");
            return false;
        }
        
        // If status is 200, we might have gotten a token (unlikely with dummy code, but possible)
        if (statusCode == 200) {
            log.info("Google credentials validated successfully - got 200 response");
            return true;
        }
        
        // For unknown responses, be strict and return false
        // Only return true if we're certain credentials are valid
        log.warn("Google credentials validation: Unknown response. Status: {}, Body: {}. Assuming invalid credentials to be safe.", 
            statusCode, responseBody.substring(0, Math.min(200, responseBody.length())));
        return false;
    }
    
    /**
     * Decodes a URL-encoded value, returning the original value if decoding fails.
     */
    private String decodeUrlValue(String value) {
        try {
            return java.net.URLDecoder.decode(value, CHARSET_UTF8);
        } catch (Exception e) {
            return value;
        }
    }

}
