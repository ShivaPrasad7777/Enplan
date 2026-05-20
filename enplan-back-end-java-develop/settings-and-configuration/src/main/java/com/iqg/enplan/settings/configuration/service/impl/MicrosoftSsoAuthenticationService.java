package com.iqg.enplan.settings.configuration.service.impl;

import com.iqg.enplan.settings.configuration.dto.*;
import com.iqg.enplan.settings.configuration.exception.SsoAuthenticationException;
import com.iqg.enplan.settings.configuration.exception.SsoConfigurationException;
import com.iqg.enplan.settings.configuration.model.SsoConfig;
import com.iqg.enplan.settings.configuration.repository.SsoConfigRepository;
import com.iqg.enplan.settings.configuration.service.SsoAuthenticationService;
import com.iqg.enplan.settings.configuration.util.SamlUtil;
import com.microsoft.aad.msal4j.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import java.net.MalformedURLException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDateTime;
import java.util.*;
import java.util.Base64;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;

/**
 * Implementation of SSO authentication for Microsoft Azure Active Directory.
 * Handles OAuth2/OpenID Connect authentication flow with Microsoft identity platform.
 */
@Slf4j
@Service("microsoftSsoAuthenticationService")
public class MicrosoftSsoAuthenticationService extends BaseSsoAuthenticationService implements SsoAuthenticationService {

    private static final String MICROSOFT_AUTHORITY_URL = "https://login.microsoftonline.com/";
    private static final String MICROSOFT_GRAPH_URL = "https://graph.microsoft.com/v1.0/me";
    private static final String DEFAULT_SCOPE = "https://graph.microsoft.com/.default openid profile email";
    private static final String PROVIDER_MICROSOFT = "microsoft";
    private static final String JSON_KEY_TENANT_ID = "tenantId";
    private static final String JSON_KEY_IDP_URL = "idpUrl";
    private static final String JSON_KEY_CLIENT_ID = "clientId";
    private static final String MICROSOFT_LOGIN_ONLINE = "login.microsoftonline.com";
    private static final String CHARSET_UTF8 = "UTF-8";
    private static final String ERROR_KEY_CONNECTION = "connection";

    public MicrosoftSsoAuthenticationService(SsoConfigRepository ssoConfigRepository) {
        super(ssoConfigRepository);
    }
    private final HttpClient httpClient = HttpClient.newHttpClient();

    @Override
    public SsoValidationResponse validateSsoConfiguration(SsoValidationRequest request) throws SsoConfigurationException {
        log.info("Validating Microsoft SSO configuration");
        
        String authProtocol = request.getAuthProtocol();
        if (authProtocol == null || authProtocol.trim().isEmpty()) {
            authProtocol = PROTOCOL_OAUTH2;
        }
        authProtocol = authProtocol.toLowerCase().trim();

        SsoValidationResponse response = SsoValidationResponse.builder()
                .provider(PROVIDER_MICROSOFT)
                .validatedAt(LocalDateTime.now())
                .build();

        List<SsoValidationResponse.ValidationCheck> checks = new ArrayList<>();

        // Validate tenant ID
        validateTenantId(request, response, checks);

        // Protocol-specific validation
        if (PROTOCOL_SAML.equals(authProtocol) || PROTOCOL_SAML2.equals(authProtocol) || PROTOCOL_SAML2_0.equals(authProtocol)) {
            validateSamlConfiguration(request, response, checks);
        } else {
            validateOAuth2Configuration(request, response, checks);
        }

        response.setValidationChecks(checks);
        // validity is computed from errors; setMessage based on computed validity
        response.setMessage(response.isValid() ?
            "Microsoft SSO configuration is valid" :
            "Microsoft SSO configuration validation failed");

        return response;
    }
    
    private void validateTenantId(SsoValidationRequest request, SsoValidationResponse response, 
                                  List<SsoValidationResponse.ValidationCheck> checks) {
        if (request.getTenantId() == null || request.getTenantId().trim().isEmpty()) {
            response.addError(JSON_KEY_TENANT_ID, "MISSING_TENANT_ID", "Tenant ID is required for Microsoft SSO");
        } else {
            checks.add(SsoValidationResponse.ValidationCheck.builder()
                    .checkName("Tenant ID Validation")
                    .passed(true)
                    .message("Tenant ID is present")
                    .build());
        }
    }
    
    private void validateSamlConfiguration(SsoValidationRequest request, SsoValidationResponse response,
                                           List<SsoValidationResponse.ValidationCheck> checks) {
        log.info("Validating SAML 2.0 configuration for Microsoft");
        
        // Validate certificate
        validateSamlCertificate(request, response, checks);
        
        // Validate IdP URL
        validateSamlIdpUrl(request, response, checks);
        
        // Validate optional Client ID
        validateSamlClientId(request, response, checks);
        
        // Server-side validation for SAML: Validate tenant ID
        validateSamlTenant(request, response, checks);
    }
    
    private void validateSamlCertificate(SsoValidationRequest request, SsoValidationResponse response,
                                       List<SsoValidationResponse.ValidationCheck> checks) {
        if (request.getCertificate() == null || request.getCertificate().trim().isEmpty()) {
            response.addError("certificate", "MISSING_CERTIFICATE", 
                "Certificate is required for SAML 2.0 authentication");
        } else {
            try {
                validateCertificateFormat(request.getCertificate());
                checks.add(SsoValidationResponse.ValidationCheck.builder()
                        .checkName("Certificate Format")
                        .passed(true)
                        .message("Certificate format is valid")
                        .build());
            } catch (Exception e) {
                response.addError("certificate", "INVALID_CERTIFICATE_FORMAT", 
                    "Certificate format is invalid: " + e.getMessage());
            }
        }
    }
    
    private void validateSamlIdpUrl(SsoValidationRequest request, SsoValidationResponse response,
                                   List<SsoValidationResponse.ValidationCheck> checks) {
        if (request.getIdpUrl() == null || request.getIdpUrl().trim().isEmpty()) {
            response.addError(JSON_KEY_IDP_URL, "MISSING_IDP_URL", 
                "IdP URL is required for SAML 2.0 authentication");
        } else {
            String idpUrl = request.getIdpUrl();
            String urlType = determineSamlUrlType(idpUrl);
            
            if (urlType != null) {
                checks.add(SsoValidationResponse.ValidationCheck.builder()
                        .checkName("IdP URL Format")
                        .passed(true)
                        .message("IdP URL is a valid Microsoft SAML endpoint (" + urlType + ")")
                        .build());
            } else {
                response.addWarning(JSON_KEY_IDP_URL, "UNEXPECTED_IDP_URL",
                    "IdP URL does not appear to be a Microsoft SAML endpoint",
                    "For SAML, use either: 1) Launcher URL (IdP-initiated): https://launcher.myapps.microsoft.com/api/signin/... OR 2) Standard endpoint (SP-initiated): https://login.microsoftonline.com/{tenantId}/saml2");
            }
        }
    }
    
    private String determineSamlUrlType(String idpUrl) {
        if (com.iqg.enplan.settings.configuration.util.MicrosoftSamlUrlBuilder.isLauncherUrl(idpUrl)) {
            return "IdP-initiated SSO launcher URL";
        } else if (idpUrl.contains(MICROSOFT_LOGIN_ONLINE)) {
            return "Standard SAML endpoint";
        }
        return null;
    }
    
    private void validateSamlClientId(SsoValidationRequest request, SsoValidationResponse response,
                                     List<SsoValidationResponse.ValidationCheck> checks) {
        if (request.getClientId() != null && !request.getClientId().trim().isEmpty()) {
            if (!isValidGuid(request.getClientId())) {
                response.addWarning(JSON_KEY_CLIENT_ID, "INVALID_CLIENT_ID_FORMAT",
                    "Client ID is not a valid GUID (may be optional for SAML)",
                    "Client ID is optional for SAML 2.0. You can leave it empty or provide a valid GUID.");
            } else {
                checks.add(SsoValidationResponse.ValidationCheck.builder()
                        .checkName("Client ID Format")
                        .passed(true)
                        .message("Client ID is a valid GUID")
                        .build());
            }
        }
    }
    
    private void validateSamlTenant(SsoValidationRequest request, SsoValidationResponse response,
                                   List<SsoValidationResponse.ValidationCheck> checks) {
        if (request.getTenantId() != null && !request.getTenantId().trim().isEmpty()) {
            boolean tenantValid = validateMicrosoftSamlTenant(request.getTenantId());
            if (tenantValid) {
                checks.add(SsoValidationResponse.ValidationCheck.builder()
                        .checkName("Microsoft Tenant Validation")
                        .passed(true)
                        .message("Tenant ID is valid (verified with Microsoft servers)")
                        .build());
            } else {
                response.addError(JSON_KEY_TENANT_ID, "INVALID_TENANT_ID",
                        "Tenant ID is invalid or not accessible (verified with Microsoft servers)");
            }
        }
    }
    
    private void validateOAuth2Configuration(SsoValidationRequest request, SsoValidationResponse response,
                                            List<SsoValidationResponse.ValidationCheck> checks) {
        log.info("Validating OAuth 2.0 / OpenID Connect configuration for Microsoft");
        
        // Validate client ID
        validateOAuth2ClientId(request, response, checks);
        
        // Validate client secret
        validateOAuth2ClientSecret(request, response, checks);
        
        // Validate IdP URL
        validateOAuth2IdpUrl(request, response, checks);
        
        // Validate redirect URI
        validateOAuth2RedirectUri(request, response);
        
        // Test connection if requested
        if (request.isTestConnection()) {
            testMicrosoftAuthority(request, response, checks);
        }
        
        // Server-side validation: Validate credentials
        validateOAuth2Credentials(request, response, checks);
    }
    
    private void validateOAuth2ClientId(SsoValidationRequest request, SsoValidationResponse response,
                                        List<SsoValidationResponse.ValidationCheck> checks) {
        if (request.getClientId() == null || request.getClientId().trim().isEmpty()) {
            response.addError(JSON_KEY_CLIENT_ID, "MISSING_CLIENT_ID", "Client ID is required for OAuth 2.0");
        } else if (!isValidGuid(request.getClientId())) {
            response.addError(JSON_KEY_CLIENT_ID, "INVALID_CLIENT_ID", "Client ID must be a valid GUID");
        } else {
            checks.add(SsoValidationResponse.ValidationCheck.builder()
                    .checkName("Client ID Format")
                    .passed(true)
                    .message("Client ID is a valid GUID")
                    .build());
        }
    }
    
    private void validateOAuth2ClientSecret(SsoValidationRequest request, SsoValidationResponse response,
                                           List<SsoValidationResponse.ValidationCheck> checks) {
        if (request.getClientSecret() == null || request.getClientSecret().trim().isEmpty()) {
            response.addError("clientSecret", "MISSING_CLIENT_SECRET", "Client secret is required for OAuth 2.0");
        } else {
            checks.add(SsoValidationResponse.ValidationCheck.builder()
                    .checkName("Client Secret")
                    .passed(true)
                    .message("Client secret is present")
                    .build());
        }
    }
    
    private void validateOAuth2IdpUrl(SsoValidationRequest request, SsoValidationResponse response,
                                     List<SsoValidationResponse.ValidationCheck> checks) {
        if (request.getIdpUrl() != null && !request.getIdpUrl().trim().isEmpty()) {
            String idpUrl = request.getIdpUrl();
            if (idpUrl.contains(MICROSOFT_LOGIN_ONLINE)) {
                checks.add(SsoValidationResponse.ValidationCheck.builder()
                        .checkName("IdP URL Format")
                        .passed(true)
                        .message("IdP URL is a valid Microsoft OAuth 2.0 endpoint")
                        .build());
            } else {
                response.addWarning(JSON_KEY_IDP_URL, "UNEXPECTED_IDP_URL",
                    "IdP URL does not appear to be a Microsoft OAuth 2.0 endpoint",
                    "For OAuth 2.0, expected URL format: https://login.microsoftonline.com/{tenantId}/oauth2/v2.0/authorize or https://login.microsoftonline.com/{tenantId}");
            }
        }
    }
    
    void validateOAuth2RedirectUri(SsoValidationRequest request, SsoValidationResponse response) {
        if (request.isValidateRedirectUri() && request.getRedirectUri() != null && !request.getRedirectUri().trim().isEmpty() &&
            !request.getRedirectUri().startsWith("https://") &&
            !request.getRedirectUri().startsWith("http://localhost")) {
            response.addWarning("redirectUri", "INSECURE_REDIRECT_URI",
                    "Redirect URI should use HTTPS in production",
                    "Use HTTPS for production deployments");
        }
    }
    
    private void validateOAuth2Credentials(SsoValidationRequest request, SsoValidationResponse response,
                                          List<SsoValidationResponse.ValidationCheck> checks) {
        if (request.getClientId() != null && request.getClientSecret() != null && 
            request.getTenantId() != null) {
            boolean credentialsValid = validateMicrosoftCredentials(
                request.getClientId(), 
                request.getClientSecret(), 
                request.getTenantId()
            );
            if (credentialsValid) {
                checks.add(SsoValidationResponse.ValidationCheck.builder()
                        .checkName("Microsoft Credentials Validation")
                        .passed(true)
                        .message("Client ID and Secret are valid (verified with Microsoft servers)")
                        .build());
            } else {
                response.addError("credentials", "INVALID_CREDENTIALS",
                        "Client ID and/or Secret are invalid (verified with Microsoft servers)");
            }
        }
    }

    @Override
    public SsoAuthenticationResponse authenticate(SsoAuthenticationRequest request)
            throws SsoAuthenticationException, SsoConfigurationException {

        log.info("Authenticating user with Microsoft SSO for provider: {}", request.getProvider());

        try {
            // Validate request
            validateAuthenticationRequest(request);

            // Get SSO configuration (READ-ONLY operation - no data modification)
            // This method only reads from database and does NOT delete, update, or modify any data
            SsoConfig config = getSsoConfig(PROVIDER_MICROSOFT);

            // Validate protocol-specific requirements
            validateProtocolRequirements(config, request);

            // Route to appropriate handler based on authentication protocol
            String authProtocol = normalizeAuthProtocol(config.getAuthProtocol());

            if (isSamlProtocol(authProtocol)) {
                // Handle SAML 2.0 authentication
                log.info("Routing to SAML 2.0 authentication handler");
                return handleSamlAuthentication(request, config);
            } else {
                // Handle OAuth 2.0 / OpenID Connect authentication
                return handleOAuth2Authentication(request, config);
            }

        } catch (SsoAuthenticationException e) {
            log.error("Microsoft SSO authentication failed: {}", e.getMessage());
            throw e;
        } catch (SsoConfigurationException e) {
            log.error("Microsoft SSO configuration error: {}", e.getMessage());
            throw e;
        } catch (Exception e) {
            log.error("Microsoft SSO authentication failed with unexpected error", e);
            throw new SsoAuthenticationException("Authentication failed: " + e.getMessage(), e);
        }
    }


    private SsoAuthenticationResponse handleOAuth2Authentication(SsoAuthenticationRequest request, SsoConfig config)
            throws SsoAuthenticationException {
        log.info("Routing to OAuth 2.0 / OpenID Connect authentication handler");
        
        String redirectUri = resolveRedirectUri(request, config);
        
        ConfidentialClientApplication app;
        try {
            app = buildConfidentialClientApplication(
                    config, request.getClientId(), request.getClientSecret());
        } catch (MalformedURLException e) {
            log.error("Failed to build MSAL application: Invalid authority URL", e);
            throw new SsoAuthenticationException("Invalid Microsoft authority URL configuration: " + e.getMessage(), e);
        }

        if (request.getAuthorizationCode() != null) {
            log.info("Processing OAuth 2.0 authorization code flow");
            return handleAuthorizationCodeFlow(app, request, redirectUri);
        } else if (request.getRefreshToken() != null) {
            log.info("Processing OAuth 2.0 refresh token flow");
            return handleRefreshTokenFlow(app, request);
        } else {
            throw new SsoAuthenticationException("No authorization code or refresh token provided for OAuth 2.0 authentication");
        }
    }

    private String resolveRedirectUri(SsoAuthenticationRequest request, SsoConfig config) throws SsoAuthenticationException {
        String redirectUri = request.getRedirectUri();
        if (redirectUri == null || redirectUri.trim().isEmpty()) {
            redirectUri = config.getRedirectUrl();
            if (redirectUri == null || redirectUri.trim().isEmpty()) {
                throw new SsoAuthenticationException("Redirect URI is required for OAuth 2.0 protocol but not provided in request or configuration");
            }
            log.debug("Using configured redirect URI: {}", redirectUri);
        }
        return redirectUri;
    }

    /**
     * Validates the authentication request before processing.
     */
    private void validateAuthenticationRequest(SsoAuthenticationRequest request) throws SsoAuthenticationException {
        if (request.getProvider() == null || !request.getProvider().equalsIgnoreCase(PROVIDER_MICROSOFT)) {
            throw new SsoAuthenticationException("Invalid provider. Expected '" + PROVIDER_MICROSOFT + "'");
        }

        // Check for OAuth 2.0 credentials (authorization code or refresh token)
        boolean hasOAuthCredentials = request.getAuthorizationCode() != null || request.getRefreshToken() != null;
        
        // Check for SAML 2.0 credentials (SAMLResponse in additionalParams)
        boolean hasSamlCredentials = false;
        if (request.getAdditionalParams() != null) {
            String samlResponse = request.getAdditionalParams().get("SAMLResponse");
            if (samlResponse == null) {
                samlResponse = request.getAdditionalParams().get("samlResponse");
            }
            hasSamlCredentials = samlResponse != null && !samlResponse.trim().isEmpty();
        }

        // At least one authentication method must be provided
        if (!hasOAuthCredentials && !hasSamlCredentials) {
            throw new SsoAuthenticationException(
                "Either authorization code, refresh token, or SAMLResponse must be provided. " +
                "For OAuth 2.0: provide authorizationCode or refreshToken. " +
                "For SAML 2.0: provide SAMLResponse in additionalParams.");
        }

        if (request.getAuthorizationCode() != null && request.getRefreshToken() != null) {
            log.warn("Both authorization code and refresh token provided. Using authorization code.");
        }
    }


    @Override
    public String getAuthorizationUrl(String provider, String redirectUri, String state, String protocol)
            throws SsoConfigurationException {

        // Use SsoConfig table only (for /api/sso/auth/authorize endpoint)
        ConfigAndProtocol configAndProtocol = resolveConfigAndProtocol(protocol);
        SsoConfig config = configAndProtocol.config();
        String authProtocol = configAndProtocol.protocol();

        // Generate URL based on protocol
        if (isSamlProtocol(authProtocol)) {
            // Generate SAML 2.0 login URL
            return getSamlLoginUrl(config, redirectUri, state);
        } else {
            // Generate OAuth 2.0 / OpenID Connect authorization URL
            return getOAuth2AuthorizationUrl(config, redirectUri, state);
        }
    }

    private record ConfigAndProtocol(SsoConfig config, String protocol) {}

    private ConfigAndProtocol resolveConfigAndProtocol(String protocol) throws SsoConfigurationException {
        // If protocol is specified, get config for that specific protocol
        if (protocol != null && !protocol.trim().isEmpty()) {
            String authProtocol = protocol.toLowerCase().trim();
            SsoConfig config = getSsoConfigByProtocol(PROVIDER_MICROSOFT, authProtocol);
            return new ConfigAndProtocol(config, authProtocol);
        } else {
            // Default to OAuth 2.0 when no protocol is specified
            return resolveDefaultConfig();
        }
    }

    private ConfigAndProtocol resolveDefaultConfig() throws SsoConfigurationException {
        String authProtocol = BaseSsoAuthenticationService.PROTOCOL_OAUTH2;
        try {
            // Try to get OAuth 2.0 config first
            SsoConfig config = getSsoConfigByProtocol(PROVIDER_MICROSOFT, authProtocol);
            log.debug("Using OAuth 2.0 configuration (default)");
            return new ConfigAndProtocol(config, authProtocol);
        } catch (SsoConfigurationException e) {
            // If OAuth 2.0 config doesn't exist, try to find it from all configs
            log.warn("OAuth 2.0 configuration not found via protocol-specific query, searching all configs: {}", e.getMessage());
            return findConfigFromAllConfigs();
        }
    }

    private ConfigAndProtocol findConfigFromAllConfigs() throws SsoConfigurationException {
        List<SsoConfig> allConfigs = ssoConfigRepository.findAllByProviderName(PROVIDER_MICROSOFT);
        
        // First, try to find OAuth 2.0 config
        Optional<SsoConfig> oauthConfig = allConfigs.stream()
            .filter(c -> isOAuth2Protocol(c.getAuthProtocol()))
            .findFirst();
        
        if (oauthConfig.isPresent()) {
            log.info("Found OAuth 2.0 configuration from all configs");
            return new ConfigAndProtocol(oauthConfig.get(), BaseSsoAuthenticationService.PROTOCOL_OAUTH2);
        }
        
        // If no OAuth 2.0 config, check if there's only one config (likely SAML)
        if (allConfigs.size() == 1) {
            return handleSingleConfig(allConfigs.get(0));
        } else if (allConfigs.isEmpty()) {
            throw new SsoConfigurationException(
                "No SSO configuration found for Microsoft. Please create a configuration first.");
        } else {
            // Multiple configs exist but no OAuth 2.0 - require protocol parameter
            throw new SsoConfigurationException(
                "Multiple SSO configurations exist for Microsoft, but no OAuth 2.0 configuration found. " +
                "Please specify the protocol parameter (e.g., ?protocol=saml) in the request.");
        }
    }

    private boolean isOAuth2Protocol(String protocol) {
        return protocol != null && (BaseSsoAuthenticationService.PROTOCOL_OAUTH2.equalsIgnoreCase(protocol) || "oidc".equalsIgnoreCase(protocol));
    }

    private ConfigAndProtocol handleSingleConfig(SsoConfig config) {
        String detectedProtocol = config.getAuthProtocol();
        if (detectedProtocol != null && !detectedProtocol.trim().isEmpty()) {
            String authProtocol = detectedProtocol.toLowerCase().trim();
            log.info("Auto-detected protocol '{}' from single available configuration", authProtocol);
            return new ConfigAndProtocol(config, authProtocol);
        } else {
            // If protocol is null, default to OAuth 2.0
            log.warn("Configuration found but auth_protocol is null, defaulting to OAuth 2.0");
            return new ConfigAndProtocol(config, BaseSsoAuthenticationService.PROTOCOL_OAUTH2);
        }
    }

    /**
     * Generates SAML 2.0 login URL for Microsoft Azure AD.
     * Uses the launcher URL (IdP-initiated SSO) which returns SAML response.
     * Note: Launcher URLs cannot force login page if user is already authenticated.
     * This is a limitation of Microsoft's IdP-initiated SSO.
     * To force login, users should log out of Microsoft first or use incognito mode.
     *
     * @param config the SSO configuration
     * @param redirectUri the redirect URI (ACS URL) where SAML response will be sent
     * @param state optional state parameter for CSRF protection
     * @return SAML login URL that returns SAML response
     */
    private String getSamlLoginUrl(SsoConfig config, String redirectUri, String state) {
        
        // Get redirect_uri (ACS URL - must match Reply URL configured in Azure AD)
        String acsUrl = redirectUri;
        if (acsUrl == null || acsUrl.trim().isEmpty()) {
            if (config.getRedirectUrl() == null || config.getRedirectUrl().trim().isEmpty()) {
                throw new SsoConfigurationException(
                    "Redirect URI (ACS URL) is required for SAML authentication. " +
                    "Please configure redirect_url in your SSO configuration. " +
                    "This should be: http://localhost:3000/sso-providers " +
                    "(or your production URL). Make sure this matches the Reply URL in Azure AD.");
            }
            acsUrl = config.getRedirectUrl();
        }
        
        // Check if we have a launcher URL (IdP-initiated SSO) - this returns SAML response
        String idpUrl = config.getIdpUrl();
        if (idpUrl != null && !idpUrl.trim().isEmpty() && 
            com.iqg.enplan.settings.configuration.util.MicrosoftSamlUrlBuilder.isLauncherUrl(idpUrl)) {
            
            // We have a launcher URL - this will return SAML response (not OAuth2 code)
            // IMPORTANT: Launcher URLs (IdP-initiated SSO) cannot force login page
            // If user is already authenticated, login page will be skipped but SAML response will still be returned
            String launcherUrl = com.iqg.enplan.settings.configuration.util.MicrosoftSamlUrlBuilder.buildLauncherUrl(idpUrl, state);
            
            log.info("Using launcher URL for SAML (IdP-initiated SSO)");
            log.info("Flow: Launcher URL -> (Login Page if not authenticated) -> SAML Response");
            log.warn("NOTE: Launcher URLs cannot force login page if user is already authenticated to Microsoft.");
            log.warn("To see login page: 1) Log out of Microsoft first, or 2) Use incognito/private browsing mode");
            log.info("IMPORTANT: Make sure your Azure AD Reply URL is set to: {}", acsUrl);
            log.info("The /authenticate endpoint now accepts both JSON and form data (SAML responses)");
            
            return launcherUrl;
        }
        
        // If no launcher URL, we can't generate proper SAML URL without SAMLRequest
        throw new SsoConfigurationException(
            "Launcher URL (IdP URL) is required for SAML authentication. " +
            "Please configure idp_url in your SSO configuration with the launcher URL from Azure AD. " +
            "Format: https://launcher.myapps.microsoft.com/api/signin/{app-id}?tenantId={tenant-id}");
    }

    /**
     * Generates OAuth 2.0 / OpenID Connect authorization URL for Microsoft Azure AD.
     *
     * @param config the SSO configuration
     * @param redirectUri the redirect URI for OAuth callback
     * @param state optional state parameter for CSRF protection
     * @return OAuth 2.0 authorization URL
     */
    private String getOAuth2AuthorizationUrl(SsoConfig config, String redirectUri, String state)
            throws SsoConfigurationException {
        
        String tenantId = extractTenantId(config);

        // Use provided redirectUri or fall back to configured one from database
        String finalRedirectUri = redirectUri;
        if (finalRedirectUri == null || finalRedirectUri.trim().isEmpty()) {
            if (config.getRedirectUrl() == null || config.getRedirectUrl().trim().isEmpty()) {
                throw new SsoConfigurationException("Redirect URI is required but not provided in request or configuration");
            }
            finalRedirectUri = config.getRedirectUrl();
            log.debug("Using configured redirect URI from database: {}", finalRedirectUri);
        }

        return com.iqg.enplan.settings.configuration.util.MicrosoftOAuth2UrlBuilder.buildAuthorizationUrl(
            tenantId, config.getClientId(), finalRedirectUri, DEFAULT_SCOPE, state);
    }


    @Override
    public SsoAuthenticationResponse handleOAuth2Callback(String provider, String code, String state, String redirectUri)
            throws SsoAuthenticationException, SsoConfigurationException {

        SsoAuthenticationRequest request = SsoAuthenticationRequest.builder()
                .provider(PROVIDER_MICROSOFT)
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
                .provider(PROVIDER_MICROSOFT)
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
        // Microsoft doesn't provide a token revocation endpoint for OAuth2
        // Tokens expire naturally based on their lifetime
        log.info("Microsoft tokens cannot be explicitly revoked, they expire based on lifetime");
        return false;
    }

    @Override
    public boolean validateToken(String provider, String accessToken) {
        try {
            // Call Microsoft Graph API to validate token
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(MICROSOFT_GRAPH_URL))
                    .header("Authorization", "Bearer " + accessToken)
                    .GET()
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            return response.statusCode() == 200;

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("Interrupted while validating Microsoft token", e);
            return false;
        } catch (Exception e) {
            log.error("Failed to validate Microsoft token", e);
            return false;
        }
    }


    /**
     * Gets SSO configuration for a specific provider and authentication protocol.
     * This allows multiple configurations for the same provider (e.g., OAuth 2.0 and SAML 2.0).
     *
     * @param provider the provider name
     * @param authProtocol the authentication protocol (e.g., "oauth2", "saml", "oidc")
     * @return the SSO configuration
     * @throws SsoConfigurationException if no configuration is found
     */
    private SsoConfig getSsoConfigByProtocol(String provider, String authProtocol) throws SsoConfigurationException {
        if (authProtocol == null || authProtocol.trim().isEmpty()) {
            // Fall back to default method if protocol not specified
            return getSsoConfig(provider);
        }
        
        return ssoConfigRepository.findByProviderNameAndAuthProtocol(provider, authProtocol.toLowerCase().trim())
                .orElseThrow(() -> new SsoConfigurationException(
                    String.format("No configuration found for provider '%s' with protocol '%s'. " +
                        "Please ensure a configuration exists with auth_protocol = '%s' in the database.",
                        provider, authProtocol, authProtocol)));
    }

    private ConfidentialClientApplication buildConfidentialClientApplication(
            SsoConfig config, String clientId, String clientSecret) throws MalformedURLException {
        String tenantId = extractTenantId(config);
        return com.iqg.enplan.settings.configuration.util.MicrosoftAuthenticationUtil.buildConfidentialClientApplication(
                tenantId, config.getClientId(), clientId, config.getClientSecret(), clientSecret);
    }

    private SsoAuthenticationResponse handleAuthorizationCodeFlow(
            ConfidentialClientApplication app, SsoAuthenticationRequest request, String redirectUri) {

        try {
            // Extract authorization code - handle both URL format and plain code
            String authorizationCode = com.iqg.enplan.settings.configuration.util.MicrosoftAuthenticationUtil.extractAuthorizationCode(request.getAuthorizationCode());
            
            if (authorizationCode == null || authorizationCode.trim().isEmpty()) {
                throw new SsoAuthenticationException("Authorization code is required but was not found");
            }

            log.info("Exchanging authorization code for tokens");
            log.debug("Using redirect URI: {}", redirectUri);
            log.debug("Authorization code length: {}", authorizationCode.length());

            AuthorizationCodeParameters parameters = AuthorizationCodeParameters.builder(
                    authorizationCode,
                    URI.create(redirectUri))
                    .scopes(com.iqg.enplan.settings.configuration.util.MicrosoftAuthenticationUtil.parseScopes(request.getScope()))
                    .build();

            CompletableFuture<IAuthenticationResult> future = app.acquireToken(parameters);
            IAuthenticationResult result = future.join();

            log.info("Successfully exchanged authorization code. Fetching user details from Microsoft Graph");

            // Fetch detailed user information from Microsoft Graph
            return buildAuthenticationResponse(result, PROVIDER_MICROSOFT);

        } catch (MsalException e) {
            log.error("MSAL error during authorization code exchange: {}", e.getMessage(), e);
            String errorCode = e.errorCode() != null ? e.errorCode() : "MSAL_ERROR";
            String detailedError = String.format(
                "Failed to exchange authorization code. Error: %s. " +
                "Common causes: 1) Redirect URI mismatch - ensure redirectUri in request matches exactly what was used to get the code. " +
                "2) Code expired or already used - get a fresh code. " +
                "3) Code format incorrect - ensure complete code including '1.' prefix. " +
                "Redirect URI used: %s", 
                errorCode, redirectUri);
            throw new SsoAuthenticationException(detailedError + " - " + e.getMessage(), e);
        } catch (Exception e) {
            log.error("Authorization code flow failed. Redirect URI used: {}", redirectUri, e);
            throw new SsoAuthenticationException("Failed to exchange authorization code: " + e.getMessage(), e);
        }
    }

    private SsoAuthenticationResponse handleRefreshTokenFlow(
            ConfidentialClientApplication app, SsoAuthenticationRequest request) {

        try {
            RefreshTokenParameters parameters = RefreshTokenParameters.builder(
                    com.iqg.enplan.settings.configuration.util.MicrosoftAuthenticationUtil.parseScopes(request.getScope()),
                    request.getRefreshToken())
                    .build();

            CompletableFuture<IAuthenticationResult> future = app.acquireToken(parameters);
            IAuthenticationResult result = future.join();

            return buildAuthenticationResponse(result, PROVIDER_MICROSOFT);

        } catch (Exception e) {
            log.error("Refresh token flow failed", e);
            throw new SsoAuthenticationException("Failed to refresh token", e);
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
            log.info("Processing SAML 2.0 authentication for Microsoft");

            // Extract SAML response from request
            String samlResponseBase64 = extractSamlResponseFromRequest(request);

            // Get certificate from configuration
            String certificate = config.getCertificate();
            if (certificate == null || certificate.trim().isEmpty()) {
                throw new SsoAuthenticationException(
                    "Certificate is required for SAML 2.0 authentication but not configured in database");
            }

            // Parse and validate SAML response
            log.debug("Parsing SAML response (length: {} characters)", samlResponseBase64.length());
            Map<String, Object> userInfo = SamlUtil.parseSamlResponse(samlResponseBase64, certificate);

            if (userInfo.isEmpty()) {
                log.warn("SAML response parsed but no user information extracted");
                throw new SsoAuthenticationException(
                    "Failed to extract user information from SAML response. " +
                    "The SAML response may not contain any user attributes or assertions.");
            }
            
            log.debug("Successfully extracted {} user attributes from SAML response", userInfo.size());

            // Build authentication response
            LocalDateTime authenticatedAt = LocalDateTime.now();
            LocalDateTime expiresAt = authenticatedAt.plusHours(1); // Default 1 hour expiration

            SsoAuthenticationResponse.SsoAuthenticationResponseBuilder responseBuilder =
                SsoAuthenticationResponse.builder()
                    .success(true)
                    .provider(PROVIDER_MICROSOFT)
                    .tokenType("SAML")
                    .expiresIn(3600L)
                    .accessTokenExpiresAt(expiresAt)
                    .authenticatedAt(authenticatedAt)
                    .emailVerified(true)
                    .grantedScopes(new HashSet<>())
                    .additionalClaims(userInfo);

            // Extract user information
            String email = extractUserInfoFromSamlResponse(userInfo, responseBuilder);
            log.info("SAML 2.0 authentication successful for user: {}", email != null ? email : "unknown");

            return responseBuilder.build();

        } catch (SsoAuthenticationException e) {
            throw e;
        } catch (Exception e) {
            log.error("SAML 2.0 authentication failed", e);
            throw new SsoAuthenticationException("SAML authentication failed: " + e.getMessage(), e);
        }
    }

    private SsoAuthenticationResponse buildAuthenticationResponse(IAuthenticationResult result, String provider) {
        IAccount account = result.account();
        LocalDateTime authenticatedAt = LocalDateTime.now();
        
        TokenExpiration expiration = calculateTokenExpiration(result, authenticatedAt);
        Map<String, Object> userInfo = com.iqg.enplan.settings.configuration.util.MicrosoftGraphUtil.fetchUserInfoFromGraph(
                result.accessToken(), httpClient);

        SsoAuthenticationResponse.SsoAuthenticationResponseBuilder responseBuilder = createBaseResponseBuilder(
                result, provider, authenticatedAt, expiration);

        setAccountInfo(responseBuilder, account);
        com.iqg.enplan.settings.configuration.util.MicrosoftGraphUtil.enhanceResponseWithUserInfo(responseBuilder, userInfo);

        return responseBuilder.build();
    }

    private record TokenExpiration(long expiresInSeconds, LocalDateTime expiresAt) {}

    private TokenExpiration calculateTokenExpiration(IAuthenticationResult result, LocalDateTime authenticatedAt) {
        if (result.expiresOnDate() != null) {
            long expiresInMillis = result.expiresOnDate().getTime() - System.currentTimeMillis();
            long expiresInSeconds = expiresInMillis / 1000;
            LocalDateTime expiresAt = LocalDateTime.now().plusSeconds(expiresInSeconds);
            return new TokenExpiration(expiresInSeconds, expiresAt);
        } else {
            // Default to 1 hour if not specified
            return new TokenExpiration(3600, authenticatedAt.plusSeconds(3600));
        }
    }

    private SsoAuthenticationResponse.SsoAuthenticationResponseBuilder createBaseResponseBuilder(
            IAuthenticationResult result, String provider, LocalDateTime authenticatedAt, TokenExpiration expiration) {
        return SsoAuthenticationResponse.builder()
                .success(true)
                .provider(provider)
                .accessToken(result.accessToken())
                .idToken(result.idToken())
                .refreshToken(null) // MSAL doesn't expose refresh token directly
                .tokenType("Bearer")
                .expiresIn(expiration.expiresInSeconds())
                .accessTokenExpiresAt(expiration.expiresAt())
                .grantedScopes(com.iqg.enplan.settings.configuration.util.MicrosoftAuthenticationUtil.parseScopes(result.scopes(), false))
                .authenticatedAt(authenticatedAt)
                .emailVerified(true); // Microsoft accounts are typically verified
    }

    private void setAccountInfo(SsoAuthenticationResponse.SsoAuthenticationResponseBuilder responseBuilder, IAccount account) {
        if (account != null) {
            responseBuilder
                    .userId(account.homeAccountId())
                    .email(account.username())
                    .displayName(account.username());
        }
    }

    /**
     * Extracts user information from SAML response and sets it in the response builder.
     * @param userInfo the user information map from SAML response
     * @param responseBuilder the response builder to populate
     * @return the email address if found, null otherwise
     */
    private String extractUserInfoFromSamlResponse(Map<String, Object> userInfo, 
                                                   SsoAuthenticationResponse.SsoAuthenticationResponseBuilder responseBuilder) {
        if (userInfo.getOrDefault("userId", userInfo.get("nameId")) instanceof String userId) {
            responseBuilder.userId(userId);
        }
        
        String email = null;
        if (userInfo.getOrDefault("email", 
            userInfo.getOrDefault("userPrincipalName", userInfo.get("nameId"))) instanceof String emailValue) {
            email = emailValue;
            responseBuilder.email(emailValue);
        }
        
        if (userInfo.getOrDefault("displayName", userInfo.get("name")) instanceof String displayName) {
            responseBuilder.displayName(displayName);
        }
        
        if (userInfo.getOrDefault("firstName", userInfo.get("givenName")) instanceof String firstName) {
            responseBuilder.firstName(firstName);
        }
        
        if (userInfo.getOrDefault("lastName", userInfo.get("surname")) instanceof String lastName) {
            responseBuilder.lastName(lastName);
        }
        
        return email;
    }

    /**
     * Extracts SAML response from the authentication request.
     * @param request the authentication request
     * @return the base64-encoded SAML response
     * @throws SsoAuthenticationException if SAML response is not found
     */
    private String extractSamlResponseFromRequest(SsoAuthenticationRequest request) throws SsoAuthenticationException {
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
        return samlResponseBase64;
    }


    private String extractTenantId(SsoConfig config) {
        // Extract tenant ID from IdP URL or use common endpoint
        String idpUrl = config.getIdpUrl();
        if (idpUrl == null || idpUrl.trim().isEmpty()) {
            return getDefaultTenantId();
        }

        String tenantId = com.iqg.enplan.settings.configuration.util.MicrosoftTenantIdExtractor.extractTenantId(idpUrl);
        // If extraction returns "common" and we have a default, use it; otherwise use extracted value
        if ("common".equals(tenantId)) {
            return getDefaultTenantId();
        }
        return tenantId;
    }

    private String getDefaultTenantId() {
        log.warn("Could not extract tenant ID from IdP URL, using 'common' endpoint");
        return "common";
    }

    private boolean isValidGuid(String guid) {
        if (guid == null) return false;
        try {
            UUID.fromString(guid);
            return true;
        } catch (IllegalArgumentException e) {
            return false;
        }
    }
    

    /**
     * Validates the format of an X.509 certificate.
     * Checks if the certificate is in PEM format and can be parsed.
     *
     * @param certificate the certificate string to validate
     * @throws SsoConfigurationException if the certificate format is invalid
     */
    private void validateCertificateFormat(String certificate) throws SsoConfigurationException {
        if (certificate == null || certificate.trim().isEmpty()) {
            throw new SsoConfigurationException("Certificate is empty");
        }

        try {
            // Clean up certificate string (remove headers, whitespace, etc.)
            String cleanedCert = certificate
                .replace("-----BEGIN CERTIFICATE-----", "")
                .replace("-----END CERTIFICATE-----", "")
                .replaceAll("\\s", "");
            
            if (cleanedCert.isEmpty()) {
                throw new SsoConfigurationException("Certificate contains no data after removing headers");
            }

            // Try to decode as base64 and parse certificate
            parseAndValidateCertificate(cleanedCert);

        } catch (SsoConfigurationException e) {
            // Re-throw SsoConfigurationException from parseAndValidateCertificate
            throw e;
        } catch (Exception e) {
            throw new SsoConfigurationException("Failed to validate certificate format: " + e.getMessage());
        }
    }

    private void testMicrosoftAuthority(SsoValidationRequest request,
                                       SsoValidationResponse response,
                                       List<SsoValidationResponse.ValidationCheck> checks) {
        try {
            String authority = MICROSOFT_AUTHORITY_URL + request.getTenantId() + "/v2.0/.well-known/openid-configuration";
            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create(authority))
                    .GET()
                    .build();

            HttpResponse<String> httpResponse = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());

            if (httpResponse.statusCode() == 200) {
                checks.add(SsoValidationResponse.ValidationCheck.builder()
                        .checkName("Microsoft Authority Connection")
                        .passed(true)
                        .message("Successfully connected to Microsoft authority")
                        .build());
            } else {
                response.addError(ERROR_KEY_CONNECTION, "AUTHORITY_CONNECTION_FAILED",
                        "Failed to connect to Microsoft authority: HTTP " + httpResponse.statusCode());
            }

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            response.addError(ERROR_KEY_CONNECTION, "AUTHORITY_CONNECTION_ERROR",
                    "Interrupted while connecting to Microsoft authority: " + e.getMessage());
        } catch (Exception e) {
            response.addError(ERROR_KEY_CONNECTION, "AUTHORITY_CONNECTION_ERROR",
                    "Error connecting to Microsoft authority: " + e.getMessage());
        }
    }

    /**
     * Validates Microsoft OAuth credentials by attempting to get a token using client credentials flow.
     * This makes an actual API call to Microsoft's token endpoint to verify credentials.
     * 
     * @param clientId Microsoft Client ID
     * @param clientSecret Microsoft Client Secret
     * @param tenantId Microsoft Tenant ID
     * @return true if credentials are valid, false otherwise
     */
    private boolean validateMicrosoftCredentials(String clientId, String clientSecret, String tenantId) {
        try {
            HttpResponse<String> response = sendCredentialsValidationRequest(clientId, clientSecret, tenantId);
            return evaluateCredentialsValidationResponse(response);
            
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("Interrupted while validating Microsoft credentials", e);
            return false;
        } catch (Exception e) {
            log.error("Microsoft credentials validation failed: {}", e.getMessage());
            return false;
        }
    }

    private HttpResponse<String> sendCredentialsValidationRequest(String clientId, String clientSecret, String tenantId)
            throws java.io.IOException, InterruptedException {
        String tokenUrl = MICROSOFT_AUTHORITY_URL + tenantId + "/oauth2/v2.0/token";
        
        String requestBody = "client_id=" + java.net.URLEncoder.encode(clientId, CHARSET_UTF8) +
                "&client_secret=" + java.net.URLEncoder.encode(clientSecret, CHARSET_UTF8) +
                "&scope=https://graph.microsoft.com/.default" +
                "&grant_type=client_credentials";
        
        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(tokenUrl))
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                .build();
        
        return httpClient.send(request, HttpResponse.BodyHandlers.ofString());
    }

    private boolean evaluateCredentialsValidationResponse(HttpResponse<String> response) {
        int statusCode = response.statusCode();
        String responseBody = response.body();
        
        // Check HTTP status code first
        if (statusCode == 401 || statusCode == 403) {
            log.error("Microsoft credentials validation failed: Unauthorized/Forbidden (HTTP {})", statusCode);
            return false;
        }
        
        // Parse response body
        if (responseBody != null) {
            Boolean result = parseCredentialsValidationResponse(responseBody);
            if (Boolean.TRUE.equals(result)) {
                return true;
            }
            // If result is false, check if it's a definitive error or "cannot determine"
            if (Boolean.FALSE.equals(result)) {
                return handleFalseValidationResult(responseBody, statusCode);
            }
        }
        
        // If status is 200 and no response body or cannot parse, credentials are valid
        if (statusCode == 200) {
            log.info("Microsoft credentials validated successfully - got 200 response");
            return true;
        }
        
        // For unknown responses, be strict and return false
        log.warn("Microsoft credentials validation: Unknown response. Status: {}, Body: {}. Assuming invalid credentials to be safe.", 
            statusCode, responseBody != null ? responseBody.substring(0, Math.min(200, responseBody.length())) : "null");
        return false;
    }

    /**
     * Handles the case when validation result is false (either definitive error or cannot determine).
     * @param responseBody the response body
     * @param statusCode the HTTP status code
     * @return true if credentials are valid (status 200), false otherwise
     */
    private boolean handleFalseValidationResult(String responseBody, int statusCode) {
        // Check if we have a definitive error in the response body
        String lowerResponseBody = responseBody.toLowerCase();
        if (isInvalidClientError(lowerResponseBody) || isInvalidRequestWithCredentials(lowerResponseBody)) {
            // Definitive error - return false immediately
            return false;
        }
        // "Cannot determine" case - check status code
        if (statusCode == 200) {
            log.info("Microsoft credentials validated successfully - got 200 response");
            return true;
        }
        // Status is not 200 and cannot determine from body - return false
        return false;
    }
    
    /**
     * Parses the response body from credentials validation to determine if credentials are valid.
     * @param responseBody the response body to parse
     * @return true if valid, false if invalid or cannot determine (caller should check status code for 200)
     */
    private Boolean parseCredentialsValidationResponse(String responseBody) {
        String lowerResponseBody = responseBody.toLowerCase();
        
        if (isInvalidClientError(lowerResponseBody)) {
            log.error("Microsoft credentials validation failed: Invalid client credentials");
            return Boolean.FALSE;
        }
        
        if (hasAccessToken(lowerResponseBody)) {
            log.info("Microsoft credentials validated successfully - token obtained");
            return Boolean.TRUE;
        }
        
        if (isInvalidScopeError(lowerResponseBody)) {
            log.info("Microsoft credentials validated successfully - client credentials are valid (invalid_scope means credentials OK)");
            return Boolean.TRUE;
        }
        
        if (isInvalidRequestWithCredentials(lowerResponseBody)) {
            log.error("Microsoft credentials validation failed: Invalid client credentials in request");
            return Boolean.FALSE;
        }
        
        // Cannot determine from response body - caller should check status code
        return Boolean.FALSE;
    }

    private boolean isInvalidClientError(String lowerResponseBody) {
        return lowerResponseBody.contains("\"error\":\"invalid_client\"") || 
               lowerResponseBody.contains("invalid_client") ||
               lowerResponseBody.contains("\"error\":\"unauthorized_client\"") ||
               lowerResponseBody.contains("unauthorized_client");
    }

    private boolean hasAccessToken(String lowerResponseBody) {
        return lowerResponseBody.contains("\"access_token\"") || 
               lowerResponseBody.contains("access_token");
    }

    private boolean isInvalidScopeError(String lowerResponseBody) {
        return lowerResponseBody.contains("\"error\":\"invalid_scope\"") || 
               lowerResponseBody.contains("invalid_scope");
    }

    private boolean isInvalidRequestWithCredentials(String lowerResponseBody) {
        boolean hasInvalidRequest = lowerResponseBody.contains("\"error\":\"invalid_request\"") || 
                                   lowerResponseBody.contains("invalid_request");
        boolean hasCredentials = lowerResponseBody.contains("client") || lowerResponseBody.contains("secret");
        return hasInvalidRequest && hasCredentials;
    }

    /**
     * Validates Microsoft SAML tenant ID and IdP URL by attempting to access Microsoft's tenant metadata.
     * This makes an actual API call to Microsoft servers to verify the tenant exists and is accessible.
     * 
     * @param tenantId Microsoft Tenant ID
     * @return true if tenant is valid, false otherwise
     */
    private boolean validateMicrosoftSamlTenant(String tenantId) {
        try {
            // Validate tenant ID by trying to access Microsoft's tenant metadata endpoint
            // This endpoint is publicly accessible and will return 404 if tenant doesn't exist
            String metadataUrl = MICROSOFT_AUTHORITY_URL + tenantId + "/.well-known/openid-configuration";
            
            log.info("Validating Microsoft SAML tenant ID: {} by accessing metadata endpoint", tenantId);
            
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(metadataUrl))
                    .GET()
                    .timeout(java.time.Duration.ofSeconds(10))
                    .build();
            
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            int statusCode = response.statusCode();
            String responseBody = response.body();
            
            // Check HTTP status code
            if (statusCode == 404) {
                log.error("Microsoft SAML tenant validation failed: Tenant ID {} not found (404)", tenantId);
                return false;
            }
            
            if (statusCode == 401 || statusCode == 403) {
                log.error("Microsoft SAML tenant validation failed: Unauthorized/Forbidden (HTTP {})", statusCode);
                return false;
            }
            
            // If we get 200, validate the response contains tenant information
            if (statusCode == 200 && responseBody != null) {
                return validateTenantMetadataResponse(responseBody, tenantId);
            }
            
            // For other status codes, be strict and return false
            log.warn("Microsoft SAML tenant validation: Unexpected status code {}. Assuming invalid tenant.", statusCode);
            return false;
            
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("Interrupted while validating Microsoft SAML tenant", e);
            return false;
        } catch (java.net.http.HttpTimeoutException e) {
            log.error("Microsoft SAML tenant validation failed: Timeout connecting to Microsoft servers");
            return false;
        } catch (java.net.ConnectException e) {
            log.error("Microsoft SAML tenant validation failed: Cannot connect to Microsoft servers");
            return false;
        } catch (Exception e) {
            // Check if it's a 404 (tenant not found)
            String errorMessage = e.getMessage();
            if (errorMessage != null && errorMessage.contains("404")) {
                log.error("Microsoft SAML tenant validation failed: Tenant ID {} not found", tenantId);
                return false;
            }
            log.error("Microsoft SAML tenant validation failed: {}", e.getMessage());
            return false;
        }
    }

    /**
     * Validates that the tenant metadata response contains valid tenant information.
     * 
     * @param responseBody the response body from the metadata endpoint
     * @param tenantId the tenant ID being validated
     * @return true if the response contains valid tenant information, false otherwise
     */
    private boolean validateTenantMetadataResponse(String responseBody, String tenantId) {
        if (responseBody == null || responseBody.trim().isEmpty()) {
            log.warn("Microsoft SAML tenant validation: Empty response body");
            return false;
        }

        try {
            // Parse the JSON response to check if it contains tenant information
            // A valid OpenID configuration should contain issuer, authorization_endpoint, etc.
            String lowerResponseBody = responseBody.toLowerCase();
            
            // Check for key OpenID configuration fields
            boolean hasIssuer = lowerResponseBody.contains("\"issuer\"") || lowerResponseBody.contains("issuer");
            boolean hasAuthorizationEndpoint = lowerResponseBody.contains("authorization_endpoint") || 
                                             lowerResponseBody.contains("\"authorization_endpoint\"");
            boolean hasTokenEndpoint = lowerResponseBody.contains("token_endpoint") || 
                                      lowerResponseBody.contains("\"token_endpoint\"");
            
            // If we have the key fields, the tenant is likely valid
            if (hasIssuer && (hasAuthorizationEndpoint || hasTokenEndpoint)) {
                // Verify the issuer contains the tenant ID
                if (lowerResponseBody.contains(tenantId.toLowerCase())) {
                    log.info("Microsoft SAML tenant validation successful: Tenant ID {} found in metadata", tenantId);
                    return true;
                } else {
                    log.warn("Microsoft SAML tenant validation: Tenant ID {} not found in metadata issuer", tenantId);
                    // Still return true if we have valid OpenID config structure, as the tenant might be valid
                    return hasIssuer && hasAuthorizationEndpoint;
                }
            }
            
            log.warn("Microsoft SAML tenant validation: Response does not appear to be a valid OpenID configuration");
            return false;
            
        } catch (Exception e) {
            log.warn("Microsoft SAML tenant validation: Error parsing metadata response: {}", e.getMessage());
            // If we got a 200 response, assume it's valid even if parsing fails
            return true;
        }
    }

    /**
     * Validates a SAML 2.0 response for Microsoft Azure AD.
     * This method parses the SAML response, validates its signature, and extracts user information.
     *
     * @param samlResponseBase64 the base64-encoded SAML response
     * @param certificate the X.509 certificate for signature validation
     * @return map containing user information extracted from the SAML assertion
     * @throws SsoAuthenticationException if validation fails
     */
    public Map<String, Object> validateSamlResponse(String samlResponseBase64, String certificate)
            throws SsoAuthenticationException {
        try {
            log.info("Validating SAML response for Microsoft");
            log.debug("SAML response length: {} characters", samlResponseBase64 != null ? samlResponseBase64.length() : 0);
            log.debug("Certificate provided: {}", certificate != null && !certificate.trim().isEmpty());

            if (samlResponseBase64 == null || samlResponseBase64.trim().isEmpty()) {
                throw new SsoAuthenticationException("SAML response is required but was not provided");
            }

            if (certificate == null || certificate.trim().isEmpty()) {
                throw new SsoAuthenticationException("Certificate is required for SAML signature validation");
            }

            // Use SamlUtil to parse and validate the SAML response
            Map<String, Object> userInfo = SamlUtil.parseSamlResponse(samlResponseBase64, certificate);

            if (userInfo.isEmpty()) {
                log.warn("SAML response validated but no user information extracted");
                throw new SsoAuthenticationException(
                    "SAML response validated successfully but no user information could be extracted. " +
                    "The SAML response may not contain any user attributes or assertions.");
            }

            log.info("SAML response validated successfully. Extracted {} user attributes", userInfo.size());
            log.debug("Extracted user info keys: {}", userInfo.keySet());

            return userInfo;

        } catch (SsoAuthenticationException e) {
            log.error("SAML validation failed: {}", e.getMessage());
            throw e;
        } catch (Exception e) {
            log.error("Unexpected error during SAML validation", e);
            throw new SsoAuthenticationException("Failed to validate SAML response: " + e.getMessage(), e);
        }
    }


    /**
     * Validates certificate validity, logging warnings for expired or not-yet-valid certificates.
     */
    private void parseAndValidateCertificate(String cleanedCert) throws SsoConfigurationException {
        try {
            byte[] certBytes = Base64.getDecoder().decode(cleanedCert);
            if (certBytes.length == 0) {
                throw new SsoConfigurationException("Certificate decoded to empty byte array");
            }

            // Try to parse as X.509 certificate
            java.security.cert.CertificateFactory factory = 
                java.security.cert.CertificateFactory.getInstance("X.509");
            java.io.InputStream certInputStream = new java.io.ByteArrayInputStream(certBytes);
            java.security.cert.X509Certificate x509Certificate = 
                (java.security.cert.X509Certificate) factory.generateCertificate(certInputStream);

            // Validate certificate is not expired (optional check)
            validateCertificateValidity(x509Certificate);

            log.debug("Certificate format validation successful. Subject: {}, Issuer: {}", 
                x509Certificate.getSubjectX500Principal(), x509Certificate.getIssuerX500Principal());

        } catch (IllegalArgumentException e) {
            throw new SsoConfigurationException("Certificate is not valid base64: " + e.getMessage());
        } catch (java.security.cert.CertificateException e) {
            throw new SsoConfigurationException("Certificate format is invalid: " + e.getMessage());
        }
    }
    
    private void validateCertificateValidity(java.security.cert.X509Certificate certificate) {
        try {
            certificate.checkValidity();
        } catch (java.security.cert.CertificateExpiredException e) {
            log.warn("Certificate is expired: {}", e.getMessage());
            // Don't fail validation for expired certificate, just warn
        } catch (java.security.cert.CertificateNotYetValidException e) {
            log.warn("Certificate is not yet valid: {}", e.getMessage());
            // Don't fail validation for not-yet-valid certificate, just warn
        }
    }
}
