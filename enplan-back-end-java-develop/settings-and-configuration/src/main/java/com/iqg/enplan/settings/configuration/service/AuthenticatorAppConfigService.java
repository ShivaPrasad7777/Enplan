package com.iqg.enplan.settings.configuration.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.iqg.enplan.settings.configuration.dto.AuthenticatorAppConfigDto;
import com.iqg.enplan.settings.configuration.dto.AuthenticatorAppValidationRequest;
import com.iqg.enplan.settings.configuration.dto.SsoAuthenticationRequest;
import com.iqg.enplan.settings.configuration.dto.SsoAuthenticationResponse;
import com.iqg.enplan.settings.configuration.dto.SsoValidationResponse;
import com.iqg.enplan.settings.configuration.exception.SsoAuthenticationException;
import com.iqg.enplan.settings.configuration.exception.SsoConfigurationException;
import com.iqg.enplan.settings.configuration.config.MicrosoftGraphProperties;
import com.iqg.enplan.settings.configuration.config.MicrosoftOAuth2Properties;
import com.iqg.enplan.settings.configuration.model.AuthenticatorAppConfig;
import com.iqg.enplan.settings.configuration.repository.AuthenticatorAppConfigRepository;
import com.iqg.enplan.settings.configuration.util.MicrosoftConstants;
import com.iqg.enplan.settings.configuration.util.MicrosoftGraphUserUtil;
import com.microsoft.aad.msal4j.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.regex.Pattern;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthenticatorAppConfigService {

    private static final String DEFAULT_AUTH_PROTOCOL = MicrosoftConstants.DEFAULT_AUTH_PROTOCOL;
    private static final String IDP_URL_REQUIRED_MSG = "IdP URL is required";
    
    // Message prefixes
    private static final String MSG_PREFIX_USER_EMAIL = MicrosoftConstants.MSG_PREFIX_USER_EMAIL;
    private static final String MSG_PREFIX_TENANT_ID = MicrosoftConstants.MSG_PREFIX_TENANT_ID;

    private final AuthenticatorAppConfigRepository authenticatorAppConfigRepository;
    private final MicrosoftOAuth2Properties microsoftOAuth2Properties;
    private final MicrosoftGraphProperties microsoftGraphProperties;
    private final HttpClient httpClient = HttpClient.newHttpClient();
    private final ObjectMapper objectMapper = new ObjectMapper();
    private MicrosoftGraphUserUtil microsoftGraphUserUtil;
    
    // Initialize microsoftGraphUserUtil after properties are injected
    private MicrosoftGraphUserUtil getMicrosoftGraphUserUtil() {
        if (microsoftGraphUserUtil == null) {
            microsoftGraphUserUtil = new MicrosoftGraphUserUtil(
                httpClient, 
                objectMapper, 
                microsoftGraphProperties.getBaseUrl()
            );
        }
        return microsoftGraphUserUtil;
    }

    /**
     * Get all Authenticator App configurations from authenticator_app_config table
     */
    public List<AuthenticatorAppConfig> getAll() {
        log.debug("Fetching all configurations from authenticator_app_config table");
        return authenticatorAppConfigRepository.findAll();
    }

    /**
     * Get Authenticator App configuration by ID from authenticator_app_config table
     */
    public Optional<AuthenticatorAppConfig> getById(Long id) {
        log.debug("Fetching configuration from authenticator_app_config table with ID: {}", id);
        return authenticatorAppConfigRepository.findById(id);
    }

    /**
     * Get Authenticator App configuration by Provider ID from authenticator_app_config table
     */
    public Optional<AuthenticatorAppConfig> getByProviderId(Long providerId) {
        log.debug("Fetching configuration from authenticator_app_config table with Provider ID: {}", providerId);
        return authenticatorAppConfigRepository.findByProviderId(providerId);
    }

    @Transactional
    public AuthenticatorAppConfig save(AuthenticatorAppConfigDto dto) {
        log.info("Saving Authenticator App configuration for provider ID: {}", dto.getProviderId());

        // Validate required fields
        if (dto.getProviderId() == null) {
            throw new IllegalArgumentException("Provider ID is required");
        }
        if (dto.getIdpUrl() == null || dto.getIdpUrl().trim().isEmpty()) {
            throw new IllegalArgumentException(IDP_URL_REQUIRED_MSG);
        }

        // Check if configuration already exists for this provider
        Optional<AuthenticatorAppConfig> existingConfig = authenticatorAppConfigRepository
                .findByProviderId(dto.getProviderId());

        AuthenticatorAppConfig config;
        if (existingConfig.isPresent()) {
            // Update existing configuration
            log.info("Updating existing Authenticator App configuration for provider ID: {}", dto.getProviderId());
            config = existingConfig.get();
        } else {
            // Create new configuration
            log.info("Creating new Authenticator App configuration for provider ID: {}", dto.getProviderId());
            config = new AuthenticatorAppConfig();
        }

        // Set all fields
        setAuthenticatorAppConfigFields(config, dto);
        
        // If tenantId is not provided, try to extract it from idpUrl
        if ((config.getTenantId() == null || config.getTenantId().trim().isEmpty()) 
                && config.getIdpUrl() != null && !config.getIdpUrl().trim().isEmpty()) {
            String extractedTenantId = com.iqg.enplan.settings.configuration.util.MicrosoftTenantIdExtractor.extractTenantId(config.getIdpUrl());
            if (extractedTenantId != null && !extractedTenantId.trim().isEmpty()) {
                config.setTenantId(extractedTenantId);
                log.debug("Extracted and stored tenant ID from IdP URL: {}", extractedTenantId);
            }
        }
        
        if (config.getAuthProtocol() == null || config.getAuthProtocol().trim().isEmpty()) {
            config.setAuthProtocol(DEFAULT_AUTH_PROTOCOL);
        }

        AuthenticatorAppConfig saved = authenticatorAppConfigRepository.save(config);
        log.info("Authenticator App configuration saved to database successfully. Config ID: {}, Provider ID: {}", 
                saved.getConfigId(), saved.getProviderId());
        
        return saved;
    }

    @Transactional
    public AuthenticatorAppConfig update(Long configId, AuthenticatorAppConfigDto dto) {
        log.info("Updating Authenticator App configuration for configId: {}", configId);

        // Get existing configuration
        Optional<AuthenticatorAppConfig> existingConfigOpt = authenticatorAppConfigRepository.findById(configId);
        if (existingConfigOpt.isEmpty()) {
            throw new IllegalArgumentException("Authenticator App configuration with ID " + configId + " not found");
        }

        AuthenticatorAppConfig config = existingConfigOpt.get();

        // Validate required fields
        if (dto.getIdpUrl() == null || dto.getIdpUrl().trim().isEmpty()) {
            throw new IllegalArgumentException(IDP_URL_REQUIRED_MSG);
        }

        // Update all fields
        setAuthenticatorAppConfigFields(config, dto);
        
        // If tenantId is not provided, try to extract it from idpUrl
        if ((config.getTenantId() == null || config.getTenantId().trim().isEmpty()) 
                && config.getIdpUrl() != null && !config.getIdpUrl().trim().isEmpty()) {
            String extractedTenantId = com.iqg.enplan.settings.configuration.util.MicrosoftTenantIdExtractor.extractTenantId(config.getIdpUrl());
            if (extractedTenantId != null && !extractedTenantId.trim().isEmpty()) {
                config.setTenantId(extractedTenantId);
                log.debug("Extracted and stored tenant ID from IdP URL: {}", extractedTenantId);
            }
        }

        AuthenticatorAppConfig saved = authenticatorAppConfigRepository.save(config);
        log.info("Authenticator App configuration updated in database successfully. Config ID: {}, Provider ID: {}", 
                saved.getConfigId(), saved.getProviderId());
        
        return saved;
    }

    @Transactional
    public void delete(Long id) {
        if (!authenticatorAppConfigRepository.existsById(id)) {
            throw new IllegalArgumentException("Authenticator App configuration with ID " + id + " not found");
        }
        authenticatorAppConfigRepository.deleteById(id);
        log.info("Authenticator App configuration deleted from database successfully. Config ID: {}", id);
    }

    /**
     * Get authorization URL for Authenticator App configuration.
     * This method uses the authenticator_app_config table.
     *
     * @param providerId the provider ID (e.g., 1 for Microsoft)
     * @param redirectUri optional redirect URI (uses config if not provided)
     * @param state optional state parameter
     * @param protocol optional protocol (oauth2, saml2, etc.)
     * @return authorization URL
     * @throws SsoConfigurationException if configuration not found or invalid
     */
    public String getAuthorizationUrl(Long providerId, String redirectUri, String state, String protocol)
            throws SsoConfigurationException {
        
        log.info("Getting authorization URL from AuthenticatorAppConfig for provider ID: {}", providerId);
        
        Optional<AuthenticatorAppConfig> configOpt = authenticatorAppConfigRepository.findByProviderId(providerId);
        if (configOpt.isEmpty()) {
            throw new SsoConfigurationException(
                "Authenticator App configuration not found for provider ID: " + providerId + 
                ". Please configure Authenticator App first using POST /api/authenticator-app");
        }
        
        AuthenticatorAppConfig config = configOpt.get();
        
        // Determine protocol
        String authProtocol = determineAuthProtocol(protocol, config);
        
        // Generate URL based on protocol
        if ("saml".equals(authProtocol) || "saml2".equals(authProtocol) || "saml2.0".equals(authProtocol)) {
            return getSamlLoginUrl(config, redirectUri, state);
        } else {
            return getOAuth2AuthorizationUrl(config, redirectUri, state);
        }
    }

    private String determineAuthProtocol(String protocol, AuthenticatorAppConfig config) {
        if (protocol != null && !protocol.trim().isEmpty()) {
            return protocol.toLowerCase().trim();
        }
        if (config.getAuthProtocol() != null && !config.getAuthProtocol().trim().isEmpty()) {
            return config.getAuthProtocol().toLowerCase().trim();
        }
        return DEFAULT_AUTH_PROTOCOL;
    }

    private String getOAuth2AuthorizationUrl(AuthenticatorAppConfig config, String redirectUri, String state)
            throws SsoConfigurationException {
        
        String tenantId = extractTenantId(config);

        if (config.getClientId() == null || config.getClientId().trim().isEmpty()) {
            throw new SsoConfigurationException("Client ID is required but not found in AuthenticatorAppConfig");
        }

        String finalRedirectUri = redirectUri;
        if (finalRedirectUri == null || finalRedirectUri.trim().isEmpty()) {
            finalRedirectUri = config.getRedirectUrl();
            if (finalRedirectUri == null || finalRedirectUri.trim().isEmpty()) {
                throw new SsoConfigurationException("Redirect URI is required but not provided in request or AuthenticatorAppConfig");
            }
        }

        return com.iqg.enplan.settings.configuration.util.MicrosoftOAuth2UrlBuilder.buildAuthorizationUrl(
            tenantId, config.getClientId(), finalRedirectUri, 
            microsoftOAuth2Properties.getDefaultScope(), state);
    }

    private String getSamlLoginUrl(AuthenticatorAppConfig config, String redirectUri, String state)
            throws SsoConfigurationException {
        
        String acsUrl = redirectUri;
        if (acsUrl == null || acsUrl.trim().isEmpty()) {
            acsUrl = config.getRedirectUrl();
            if (acsUrl == null || acsUrl.trim().isEmpty()) {
                throw new SsoConfigurationException(
                    "Redirect URI (ACS URL) is required for SAML authentication. " +
                    "Please configure redirect_url in your AuthenticatorAppConfig.");
            }
        }
        
        String idpUrl = config.getIdpUrl();
        if (idpUrl != null && !idpUrl.trim().isEmpty() && 
            com.iqg.enplan.settings.configuration.util.MicrosoftSamlUrlBuilder.isLauncherUrl(idpUrl)) {
            return com.iqg.enplan.settings.configuration.util.MicrosoftSamlUrlBuilder.buildLauncherUrl(idpUrl, state);
        }
        
        throw new SsoConfigurationException(
            "Launcher URL (IdP URL) is required for SAML authentication. " +
            "Please configure idp_url in your AuthenticatorAppConfig with the launcher URL from Azure AD.");
    }

    private String extractTenantId(AuthenticatorAppConfig config) {
        // Use stored tenantId if available, otherwise extract from idpUrl
        if (config.getTenantId() != null && !config.getTenantId().trim().isEmpty()) {
            return config.getTenantId();
        }
        return com.iqg.enplan.settings.configuration.util.MicrosoftTenantIdExtractor.extractTenantId(config.getIdpUrl());
    }

    /**
     * Authenticate using Authenticator App configuration.
     * This method uses the authenticator_app_config table.
     *
     * @param request the authentication request
     * @return authentication response
     * @throws SsoAuthenticationException if authentication fails
     * @throws SsoConfigurationException if configuration is invalid
     */
    public SsoAuthenticationResponse authenticate(SsoAuthenticationRequest request)
            throws SsoAuthenticationException, SsoConfigurationException {
        
        log.info("Authenticating using AuthenticatorAppConfig for provider: {}", request.getProvider());
        
        Long providerId = mapProviderToId(request.getProvider());
        AuthenticatorAppConfig config = getConfigForProvider(providerId, request.getProvider());
        validateConfigFields(config);
        validateProtocol(config);
        validateAuthorizationCode(request);
        String redirectUri = getRedirectUri(request, config);
        
        try {
            return performAuthentication(request, config, redirectUri);
        } catch (MsalException e) {
            log.error("MSAL error during authentication: {}", e.getMessage(), e);
            String errorCode = e.errorCode() != null ? e.errorCode() : "MSAL_ERROR";
            throw new SsoAuthenticationException(
                "Failed to authenticate. Error: " + errorCode + " - " + e.getMessage(), e);
        } catch (Exception e) {
            log.error("Authentication failed: {}", e.getMessage(), e);
            throw new SsoAuthenticationException("Authentication failed: " + e.getMessage(), e);
        }
    }
    
    private Long mapProviderToId(String provider) throws SsoConfigurationException {
        if ("microsoft".equalsIgnoreCase(provider)) {
            return MicrosoftConstants.MICROSOFT_PROVIDER_ID;
        }
        throw new SsoConfigurationException("Unsupported provider: " + provider + ". Currently only 'microsoft' is supported.");
    }
    
    private AuthenticatorAppConfig getConfigForProvider(Long providerId, String provider) throws SsoConfigurationException {
        Optional<AuthenticatorAppConfig> configOpt = authenticatorAppConfigRepository.findByProviderId(providerId);
        if (configOpt.isEmpty()) {
            throw new SsoConfigurationException(
                "Authenticator App configuration not found for provider: " + provider + 
                ". Please configure Authenticator App first using POST /api/authenticator-app");
        }
        return configOpt.get();
    }
    
    private void validateConfigFields(AuthenticatorAppConfig config) throws SsoConfigurationException {
        if (config.getClientId() == null || config.getClientId().trim().isEmpty()) {
            throw new SsoConfigurationException("Client ID is required in AuthenticatorAppConfig");
        }
        if (config.getClientSecret() == null || config.getClientSecret().trim().isEmpty()) {
            throw new SsoConfigurationException("Client Secret is required in AuthenticatorAppConfig");
        }
    }
    
    private void validateProtocol(AuthenticatorAppConfig config) throws SsoAuthenticationException {
        String authProtocol = config.getAuthProtocol();
        if (authProtocol == null || authProtocol.trim().isEmpty()) {
            authProtocol = DEFAULT_AUTH_PROTOCOL;
        }
        authProtocol = authProtocol.toLowerCase().trim();
        
        if (!DEFAULT_AUTH_PROTOCOL.equals(authProtocol) && !"oidc".equals(authProtocol)) {
            throw new SsoAuthenticationException(
                "Only OAuth 2.0/OIDC protocol is supported for Authenticator App authentication. " +
                "SAML authentication requires SSO Config. Please use /api/sso/auth/authenticate for SAML.");
        }
    }
    
    private void validateAuthorizationCode(SsoAuthenticationRequest request) throws SsoAuthenticationException {
        if (request.getAuthorizationCode() == null || request.getAuthorizationCode().trim().isEmpty()) {
            throw new SsoAuthenticationException("Authorization code is required for OAuth 2.0 authentication");
        }
    }
    
    private String getRedirectUri(SsoAuthenticationRequest request, AuthenticatorAppConfig config) throws SsoAuthenticationException {
        String redirectUri = request.getRedirectUri();
        if (redirectUri == null || redirectUri.trim().isEmpty()) {
            redirectUri = config.getRedirectUrl();
            if (redirectUri == null || redirectUri.trim().isEmpty()) {
                throw new SsoAuthenticationException("Redirect URI is required but not provided in request or AuthenticatorAppConfig");
            }
        }
        return redirectUri;
    }
    
    private SsoAuthenticationResponse performAuthentication(
            SsoAuthenticationRequest request, AuthenticatorAppConfig config, String redirectUri) 
            throws Exception {
        String tenantId = extractTenantId(config);
        
        String clientId = request.getClientId() != null ? request.getClientId() : config.getClientId();
        String clientSecret = request.getClientSecret() != null ? request.getClientSecret() : config.getClientSecret();
        
        ConfidentialClientApplication app = com.iqg.enplan.settings.configuration.util.MicrosoftAuthenticationUtil.buildConfidentialClientApplication(
                tenantId, config.getClientId(), clientId, config.getClientSecret(), clientSecret);
        
        String authorizationCode = com.iqg.enplan.settings.configuration.util.MicrosoftAuthenticationUtil.extractAuthorizationCode(request.getAuthorizationCode());
        
        log.info("Exchanging authorization code for tokens using AuthenticatorAppConfig");
        AuthorizationCodeParameters parameters = AuthorizationCodeParameters.builder(
                authorizationCode,
                URI.create(redirectUri))
                .scopes(com.iqg.enplan.settings.configuration.util.MicrosoftAuthenticationUtil.parseScopes(request.getScope()))
                .build();
        
        CompletableFuture<IAuthenticationResult> future = app.acquireToken(parameters);
        IAuthenticationResult result = future.join();
        
        log.info("Successfully exchanged authorization code. Fetching user details from Microsoft Graph");
        
        return buildAuthenticationResponse(result, request.getProvider());
    }
    
    private SsoAuthenticationResponse buildAuthenticationResponse(IAuthenticationResult result, String provider) {
        IAccount account = result.account();
        LocalDateTime authenticatedAt = LocalDateTime.now();
        
        // Calculate expiration time
        long expiresInSeconds = 0;
        LocalDateTime expiresAt = null;
        if (result.expiresOnDate() != null) {
            long expiresInMillis = result.expiresOnDate().getTime() - System.currentTimeMillis();
            expiresInSeconds = expiresInMillis / 1000;
            expiresAt = LocalDateTime.now().plusSeconds(expiresInSeconds);
        } else {
            expiresInSeconds = 3600;
            expiresAt = authenticatedAt.plusSeconds(3600);
        }
        
        // Fetch detailed user information from Microsoft Graph
        Map<String, Object> userInfo = com.iqg.enplan.settings.configuration.util.MicrosoftGraphUtil.fetchUserInfoFromGraph(
                result.accessToken(), httpClient);
        
        SsoAuthenticationResponse.SsoAuthenticationResponseBuilder responseBuilder = SsoAuthenticationResponse.builder()
                .success(true)
                .provider(provider)
                .accessToken(result.accessToken())
                .idToken(result.idToken())
                .refreshToken(null) // MSAL doesn't expose refresh token directly
                .tokenType("Bearer")
                .expiresIn(expiresInSeconds)
                .accessTokenExpiresAt(expiresAt)
                .grantedScopes(com.iqg.enplan.settings.configuration.util.MicrosoftAuthenticationUtil.parseScopes(result.scopes(), false))
                .authenticatedAt(authenticatedAt)
                .emailVerified(true);
        
        // Set user information from account
        if (account != null) {
            responseBuilder
                    .userId(account.homeAccountId())
                    .email(account.username())
                    .displayName(account.username());
        }
        
        // Enhance with information from Microsoft Graph
        com.iqg.enplan.settings.configuration.util.MicrosoftGraphUtil.enhanceResponseWithUserInfo(responseBuilder, userInfo);
        
        return responseBuilder.build();
    }
    
    /**
     * Validates Authenticator App configuration.
     * 
     * @param request the validation request containing configuration details
     * @return validation response with results and any issues found
     * @throws SsoConfigurationException if validation fails critically
     */
    public SsoValidationResponse validateConfiguration(AuthenticatorAppValidationRequest request) 
            throws SsoConfigurationException {
        log.info("Validating Authenticator App configuration for provider ID: {}", request.getProviderId());
        
        long startTime = System.currentTimeMillis();
        
        SsoValidationResponse response = SsoValidationResponse.builder()
                .provider(getProviderName(request.getProviderId()))
                .validatedAt(LocalDateTime.now())
                .build();
        
        List<SsoValidationResponse.ValidationCheck> checks = new ArrayList<>();
        
        // Validate provider ID
        validateProviderId(request, response, checks);
        
        // Validate client ID format
        validateClientId(request, response, checks);
        
        // Validate client secret
        validateClientSecret(request, response, checks);
        
        // Validate IdP URL
        validateIdpUrl(request, response, checks);
        
        // Validate redirect URL
        validateRedirectUrl(request, response, checks);
        
        // Validate auth protocol
        validateAuthProtocol(request, response, checks);
        
        // Test connection if requested
        if (request.isTestConnection() && MicrosoftConstants.MICROSOFT_PROVIDER_ID.equals(request.getProviderId())) {
            testMicrosoftAuthority(request, response, checks);
        }
        
        // Validate credentials with Microsoft if provider is Microsoft
        if (MicrosoftConstants.MICROSOFT_PROVIDER_ID.equals(request.getProviderId())) {
            validateMicrosoftCredentials(request, response, checks);
        }
        
        // Validate tenant ID if provider is Microsoft
        if (MicrosoftConstants.MICROSOFT_PROVIDER_ID.equals(request.getProviderId())) {
            validateTenantId(request, response, checks);
        }
        
        // Validate user email if provided
        if (request.getUserEmail() != null && !request.getUserEmail().trim().isEmpty()) {
            validateUserEmail(request, response, checks);
        }
        
        long duration = System.currentTimeMillis() - startTime;
        response.setValidationChecks(checks);
        response.setValidationDurationMs(duration);
        response.setMessage(response.isValid() ?
            "Authenticator App configuration is valid" :
            "Authenticator App configuration validation failed");

        log.info("Validation completed in {} ms. Valid: {}", duration, response.isValid());
        return response;
    }
    
    private String getProviderName(Long providerId) {
        if (MicrosoftConstants.MICROSOFT_PROVIDER_ID.equals(providerId)) {
            return "microsoft";
        }
        return "unknown";
    }
    
    private void validateProviderId(AuthenticatorAppValidationRequest request, 
                                    SsoValidationResponse response,
                                    List<SsoValidationResponse.ValidationCheck> checks) {
        if (request.getProviderId() == null) {
            response.addError("providerId", "MISSING_PROVIDER_ID", "Provider ID is required");
        } else if (!request.getProviderId().equals(MicrosoftConstants.MICROSOFT_PROVIDER_ID)) {
            response.addError("providerId", "UNSUPPORTED_PROVIDER", 
                    "Provider ID " + request.getProviderId() + " is not supported. Currently only Microsoft (1) is supported.");
        } else {
            checks.add(SsoValidationResponse.ValidationCheck.builder()
                    .checkName("Provider ID")
                    .passed(true)
                    .message("Provider ID is valid")
                    .build());
        }
    }
    
    private void validateClientId(AuthenticatorAppValidationRequest request,
                                  SsoValidationResponse response,
                                  List<SsoValidationResponse.ValidationCheck> checks) {
        if (request.getClientId() == null || request.getClientId().trim().isEmpty()) {
            response.addError("clientId", "MISSING_CLIENT_ID", "Client ID is required");
        } else if (!isValidGuid(request.getClientId())) {
            response.addError("clientId", "INVALID_CLIENT_ID", "Client ID must be a valid GUID");
        } else {
            checks.add(SsoValidationResponse.ValidationCheck.builder()
                    .checkName("Client ID Format")
                    .passed(true)
                    .message("Client ID is a valid GUID")
                    .build());
        }
    }
    
    private void validateClientSecret(AuthenticatorAppValidationRequest request,
                                      SsoValidationResponse response,
                                      List<SsoValidationResponse.ValidationCheck> checks) {
        if (request.getClientSecret() == null || request.getClientSecret().trim().isEmpty()) {
            response.addError("clientSecret", "MISSING_CLIENT_SECRET", "Client Secret is required");
        } else {
            checks.add(SsoValidationResponse.ValidationCheck.builder()
                    .checkName("Client Secret")
                    .passed(true)
                    .message("Client secret is present")
                    .build());
        }
    }
    
    private void validateIdpUrl(AuthenticatorAppValidationRequest request,
                                SsoValidationResponse response,
                                List<SsoValidationResponse.ValidationCheck> checks) {
        if (request.getIdpUrl() == null || request.getIdpUrl().trim().isEmpty()) {
            response.addError(MicrosoftConstants.FIELD_IDP_URL, "MISSING_IDP_URL", IDP_URL_REQUIRED_MSG);
        } else if (!request.getIdpUrl().contains("login.microsoftonline.com")) {
            response.addWarning(MicrosoftConstants.FIELD_IDP_URL, "UNEXPECTED_IDP_URL",
                    "IdP URL does not appear to be a Microsoft OAuth 2.0 endpoint",
                    "For OAuth 2.0, expected URL format: https://login.microsoftonline.com/{tenantId}");
        } else {
            checks.add(SsoValidationResponse.ValidationCheck.builder()
                    .checkName("IdP URL Format")
                    .passed(true)
                    .message("IdP URL is a valid Microsoft OAuth 2.0 endpoint")
                    .build());
        }
    }
    
    private void validateRedirectUrl(AuthenticatorAppValidationRequest request,
                                    SsoValidationResponse response,
                                    List<SsoValidationResponse.ValidationCheck> checks) {
        if (request.getRedirectUrl() == null || request.getRedirectUrl().trim().isEmpty()) {
            response.addError("redirectUrl", "MISSING_REDIRECT_URL", "Redirect URL is required");
        } else if (request.isValidateRedirectUri() && 
                   !request.getRedirectUrl().startsWith("https://") &&
                   !request.getRedirectUrl().startsWith("http://localhost")) {
            response.addWarning("redirectUrl", "INSECURE_REDIRECT_URI",
                    "Redirect URI should use HTTPS in production",
                    "Use HTTPS for production deployments");
        } else {
            checks.add(SsoValidationResponse.ValidationCheck.builder()
                    .checkName("Redirect URL")
                    .passed(true)
                    .message("Redirect URL is present and valid")
                    .build());
        }
    }
    
    private void validateAuthProtocol(AuthenticatorAppValidationRequest request,
                                      SsoValidationResponse response,
                                      List<SsoValidationResponse.ValidationCheck> checks) {
        String authProtocol = request.getAuthProtocol();
        if (authProtocol == null || authProtocol.trim().isEmpty()) {
            response.addError("authProtocol", "MISSING_AUTH_PROTOCOL", "Authentication protocol is required");
        } else {
            authProtocol = authProtocol.toLowerCase().trim();
            if (!DEFAULT_AUTH_PROTOCOL.equals(authProtocol) && !"oidc".equals(authProtocol)) {
                response.addError("authProtocol", "INVALID_AUTH_PROTOCOL",
                        "Authentication protocol must be 'oauth2' or 'oidc'");
            } else {
                checks.add(SsoValidationResponse.ValidationCheck.builder()
                        .checkName("Authentication Protocol")
                        .passed(true)
                        .message("Authentication protocol is valid: " + authProtocol)
                        .build());
            }
        }
    }
    
    private void testMicrosoftAuthority(AuthenticatorAppValidationRequest request,
                                        SsoValidationResponse response,
                                        List<SsoValidationResponse.ValidationCheck> checks) {
        try {
            // Use tenantId from request if provided, otherwise extract from idpUrl
            String tenantId = request.getTenantId();
            if (tenantId == null || tenantId.trim().isEmpty()) {
                tenantId = extractTenantIdFromIdpUrl(request.getIdpUrl());
            }
            if (tenantId == null || tenantId.trim().isEmpty()) {
                response.addError(MicrosoftConstants.FIELD_IDP_URL, MicrosoftConstants.ERROR_INVALID_TENANT_ID,
                        "Could not extract tenant ID from IdP URL or request");
                return;
            }
            
            String authority = microsoftOAuth2Properties.getAuthorityUrl() + tenantId + microsoftOAuth2Properties.getOpenidConfigPath();
            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create(authority))
                    .GET()
                    .timeout(java.time.Duration.ofSeconds(request.getValidationTimeout()))
                    .build();
            
            HttpResponse<String> httpResponse = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());
            
            if (httpResponse.statusCode() == 200) {
                checks.add(SsoValidationResponse.ValidationCheck.builder()
                        .checkName("Microsoft Authority Connection")
                        .passed(true)
                        .message("Successfully connected to Microsoft authority")
                        .build());
            } else {
                response.addError(MicrosoftConstants.FIELD_CONNECTION, "AUTHORITY_CONNECTION_FAILED",
                        "Failed to connect to Microsoft authority: HTTP " + httpResponse.statusCode());
            }
            
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            response.addError(MicrosoftConstants.FIELD_CONNECTION, "AUTHORITY_CONNECTION_ERROR",
                    "Interrupted while connecting to Microsoft authority: " + e.getMessage());
        } catch (Exception e) {
            response.addError(MicrosoftConstants.FIELD_CONNECTION, "AUTHORITY_CONNECTION_ERROR",
                    "Error connecting to Microsoft authority: " + e.getMessage());
        }
    }
    
    private void validateMicrosoftCredentials(AuthenticatorAppValidationRequest request,
                                             SsoValidationResponse response,
                                             List<SsoValidationResponse.ValidationCheck> checks) {
        try {
            // Use tenantId from request if provided, otherwise extract from idpUrl
            String tenantId = request.getTenantId();
            if (tenantId == null || tenantId.trim().isEmpty()) {
                tenantId = extractTenantIdFromIdpUrl(request.getIdpUrl());
            }
            if (tenantId == null || tenantId.trim().isEmpty()) {
                response.addError(MicrosoftConstants.FIELD_IDP_URL, MicrosoftConstants.ERROR_INVALID_TENANT_ID,
                        "Could not extract tenant ID from IdP URL or request for credential validation");
                return;
            }
            
            boolean credentialsValid = validateMicrosoftCredentials(
                    request.getClientId(),
                    request.getClientSecret(),
                    tenantId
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
            
        } catch (Exception e) {
            log.error("Error validating Microsoft credentials: {}", e.getMessage());
            response.addError("credentials", "CREDENTIALS_VALIDATION_ERROR",
                    "Error validating credentials: " + e.getMessage());
        }
    }
    
    private void validateUserEmail(AuthenticatorAppValidationRequest request,
                                  SsoValidationResponse response,
                                  List<SsoValidationResponse.ValidationCheck> checks) {
        // Validate email format first
        String emailPattern = "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$";
        Pattern pattern = Pattern.compile(emailPattern);
        boolean isValidFormat = pattern.matcher(request.getUserEmail()).matches();
        
        checks.add(SsoValidationResponse.ValidationCheck.builder()
                .checkName("User Email Format")
                .passed(isValidFormat)
                .message(isValidFormat ? "User email format is valid" : "User email format is invalid")
                .build());
        
        if (!isValidFormat) {
            response.addError(MicrosoftConstants.FIELD_USER_EMAIL, MicrosoftConstants.ERROR_INVALID_EMAIL_FORMAT,
                    "User email format is invalid: " + request.getUserEmail());
            return;
        }
        
        if (!MicrosoftConstants.MICROSOFT_PROVIDER_ID.equals(request.getProviderId())) {
            // Only validate user email for Microsoft provider
            checks.add(SsoValidationResponse.ValidationCheck.builder()
                    .checkName("User Email Validation")
                    .passed(true)
                    .message("User email validation skipped for non-Microsoft provider")
                    .build());
            return;
        }
        
        try {
            // First, get an access token using the credentials
            // Use tenantId from request if provided, otherwise extract from idpUrl
            String tenantId = request.getTenantId();
            if (tenantId == null || tenantId.trim().isEmpty()) {
                tenantId = extractTenantIdFromIdpUrl(request.getIdpUrl());
            }
            if (tenantId == null || tenantId.trim().isEmpty()) {
                response.addError(MicrosoftConstants.FIELD_USER_EMAIL, MicrosoftConstants.ERROR_TENANT_ID_REQUIRED,
                        "Cannot validate user email: Tenant ID could not be extracted from IdP URL or request");
                return;
            }
            
            // Get access token for Microsoft Graph API
            String accessToken = getMicrosoftGraphAccessToken(
                    request.getClientId(),
                    request.getClientSecret(),
                    tenantId
            );
            
            if (accessToken == null || accessToken.trim().isEmpty()) {
                response.addError(MicrosoftConstants.FIELD_USER_EMAIL, MicrosoftConstants.ERROR_ACCESS_TOKEN_ERROR,
                        "Cannot validate user email: Failed to obtain Microsoft Graph API access token. Please verify credentials.");
                return;
            }
            
            // Validate user email by checking if user exists in Microsoft Graph
            String userId = getUserIdFromEmail(request.getUserEmail(), accessToken);
            
            if (userId == null || userId.trim().isEmpty()) {
                response.addError(MicrosoftConstants.FIELD_USER_EMAIL, MicrosoftConstants.ERROR_USER_NOT_FOUND,
                        MSG_PREFIX_USER_EMAIL + request.getUserEmail() + "' not found in Microsoft tenant. " +
                        "Please verify the email address belongs to the specified tenant.");
                checks.add(SsoValidationResponse.ValidationCheck.builder()
                        .checkName("User Email Validation")
                        .passed(false)
                        .message("User email not found in Microsoft tenant")
                        .build());
                return;
            }
            
            // User exists, add success check for user existence
            checks.add(SsoValidationResponse.ValidationCheck.builder()
                    .checkName("User Email Existence")
                    .passed(true)
                    .message(MSG_PREFIX_USER_EMAIL + request.getUserEmail() + "' is valid and exists in Microsoft tenant")
                    .build());
            
            // Check if user has Microsoft Authenticator registered
            boolean hasAuthenticatorRegistered = getMicrosoftGraphUserUtil().hasMicrosoftAuthenticatorRegistered(userId, accessToken);
            
            if (!hasAuthenticatorRegistered) {
                response.addError(MicrosoftConstants.FIELD_USER_EMAIL, MicrosoftConstants.ERROR_AUTHENTICATOR_NOT_REGISTERED,
                        MSG_PREFIX_USER_EMAIL + request.getUserEmail() + "' does not have Microsoft Authenticator registered. " +
                        "Please register it via https://aka.ms/mysecurityinfo");
                checks.add(SsoValidationResponse.ValidationCheck.builder()
                        .checkName("Microsoft Authenticator Registration")
                        .passed(false)
                        .message("User does not have Microsoft Authenticator registered")
                        .build());
            } else {
                checks.add(SsoValidationResponse.ValidationCheck.builder()
                        .checkName("Microsoft Authenticator Registration")
                        .passed(true)
                        .message("User has Microsoft Authenticator registered")
                        .build());
            }
            
        } catch (Exception e) {
            log.error("Error validating user email: {}", e.getMessage(), e);
            response.addError(MicrosoftConstants.FIELD_USER_EMAIL, MicrosoftConstants.ERROR_USER_EMAIL_VALIDATION_ERROR,
                    "Error validating user email: " + e.getMessage());
        }
    }
    
    private void validateTenantId(AuthenticatorAppValidationRequest request,
                                 SsoValidationResponse response,
                                 List<SsoValidationResponse.ValidationCheck> checks) {
        try {
            // Use tenantId from request if provided, otherwise extract from idpUrl
            String tenantId = request.getTenantId();
            if (tenantId == null || tenantId.trim().isEmpty()) {
                tenantId = extractTenantIdFromIdpUrl(request.getIdpUrl());
            }
            
            if (tenantId == null || tenantId.trim().isEmpty()) {
                response.addError(MicrosoftConstants.FIELD_TENANT_ID, MicrosoftConstants.ERROR_INVALID_TENANT_ID,
                        "Tenant ID is required. Please provide tenantId in request or ensure IdP URL contains tenant ID");
                return;
            }
            
            // Basic format validation - tenant ID should be a GUID or common/organizations/consumers
            String tenantIdPattern = "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$|^(common|organizations|consumers)$";
            Pattern pattern = Pattern.compile(tenantIdPattern);
            boolean isValidFormat = pattern.matcher(tenantId).matches();
            
            if (!isValidFormat) {
                response.addWarning(MicrosoftConstants.FIELD_TENANT_ID, "INVALID_TENANT_ID_FORMAT",
                        "Tenant ID format may be invalid. Expected GUID format or 'common'/'organizations'/'consumers'",
                        "Tenant ID: " + tenantId);
            } else {
                checks.add(SsoValidationResponse.ValidationCheck.builder()
                        .checkName("Tenant ID Format")
                        .passed(true)
                        .message("Tenant ID format is valid: " + tenantId)
                        .build());
            }
            
            // Validate tenant ID by checking Microsoft OpenID configuration endpoint
            String metadataUrl = microsoftOAuth2Properties.getAuthorityUrl() + tenantId + microsoftOAuth2Properties.getOpenidConfigPath();
            
            HttpRequest httpRequest = HttpRequest.newBuilder()
                    .uri(URI.create(metadataUrl))
                    .GET()
                    .timeout(java.time.Duration.ofSeconds(request.getValidationTimeout()))
                    .build();
            
            HttpResponse<String> httpResponse = httpClient.send(httpRequest, HttpResponse.BodyHandlers.ofString());
            
            if (httpResponse.statusCode() == 200) {
                String responseBody = httpResponse.body();
                if (responseBody != null && responseBody.contains("issuer") && responseBody.contains(tenantId)) {
                    checks.add(SsoValidationResponse.ValidationCheck.builder()
                            .checkName("Tenant ID Validation")
                            .passed(true)
                            .message(MSG_PREFIX_TENANT_ID + tenantId + "' is valid and accessible")
                            .build());
                } else {
                    response.addError(MicrosoftConstants.FIELD_TENANT_ID, MicrosoftConstants.ERROR_INVALID_TENANT_ID,
                            MSG_PREFIX_TENANT_ID + tenantId + "' metadata response is invalid");
                }
            } else if (httpResponse.statusCode() == 404) {
                response.addError(MicrosoftConstants.FIELD_TENANT_ID, MicrosoftConstants.ERROR_TENANT_NOT_FOUND,
                        MSG_PREFIX_TENANT_ID + tenantId + "' not found. Please verify the tenant ID is correct.");
            } else {
                response.addError(MicrosoftConstants.FIELD_TENANT_ID, MicrosoftConstants.ERROR_TENANT_VALIDATION_ERROR,
                        "Failed to validate tenant ID: HTTP " + httpResponse.statusCode());
            }
            
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            response.addError(MicrosoftConstants.FIELD_TENANT_ID, MicrosoftConstants.ERROR_TENANT_VALIDATION_ERROR,
                    "Interrupted while validating tenant ID: " + e.getMessage());
        } catch (Exception e) {
            log.error("Error validating tenant ID: {}", e.getMessage(), e);
            response.addError(MicrosoftConstants.FIELD_TENANT_ID, MicrosoftConstants.ERROR_TENANT_VALIDATION_ERROR,
                    "Error validating tenant ID: " + e.getMessage());
        }
    }
    
    /**
     * Gets Microsoft Graph API access token using client credentials flow.
     */
    private String getMicrosoftGraphAccessToken(String clientId, String clientSecret, String tenantId) {
        try {
            String tokenUrl = microsoftOAuth2Properties.getAuthorityUrl() + tenantId + microsoftOAuth2Properties.getTokenPath();
            
            String requestBody = "client_id=" + URLEncoder.encode(clientId, StandardCharsets.UTF_8) +
                    "&client_secret=" + URLEncoder.encode(clientSecret, StandardCharsets.UTF_8) +
                    "&scope=https://graph.microsoft.com/.default" +
                    "&grant_type=client_credentials";
            
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(tokenUrl))
                    .header(MicrosoftConstants.HEADER_CONTENT_TYPE, MicrosoftConstants.CONTENT_TYPE_FORM_URLENCODED)
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .timeout(java.time.Duration.ofSeconds(30))
                    .build();
            
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            
            if (response.statusCode() == 200) {
                String responseBody = response.body();
                if (responseBody != null && responseBody.contains(MicrosoftConstants.RESPONSE_KEY_ACCESS_TOKEN)) {
                    return parseAccessTokenFromResponse(responseBody);
                }
            }
            
            return null;
            
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("Interrupted while getting Microsoft Graph access token", e);
            return null;
        } catch (Exception e) {
            log.error("Failed to get Microsoft Graph access token: {}", e.getMessage());
            return null;
        }
    }
    
    /**
     * Parses access token from JSON response body.
     * Extracted from nested try block for better maintainability.
     */
    private String parseAccessTokenFromResponse(String responseBody) {
        try {
            Map<String, Object> tokenResponse = objectMapper.readValue(responseBody, Map.class);
            return (String) tokenResponse.get(MicrosoftConstants.RESPONSE_KEY_ACCESS_TOKEN);
        } catch (Exception e) {
            log.error("Failed to parse access token from response: {}", e.getMessage());
            return null;
        }
    }
    
    /**
     * Gets user ID from email address using Microsoft Graph API.
     * Uses MicrosoftGraphUserUtil to avoid code duplication.
     */
    private String getUserIdFromEmail(String userEmail, String accessToken) {
        return getMicrosoftGraphUserUtil().getUserIdFromEmail(userEmail, accessToken);
    }
    
    private String extractTenantIdFromIdpUrl(String idpUrl) {
        if (idpUrl == null || idpUrl.trim().isEmpty()) {
            return null;
        }
        
        // Extract tenant ID from Microsoft Online URL (e.g., login.microsoftonline.com/{tenantId} or with OAuth path)
        String pattern = "login\\.microsoftonline\\.com/([^/]+)";
        java.util.regex.Pattern p = java.util.regex.Pattern.compile(pattern);
        java.util.regex.Matcher m = p.matcher(idpUrl);
        
        if (m.find()) {
            return m.group(1);
        }
        
        return null;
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
    
    private boolean validateMicrosoftCredentials(String clientId, String clientSecret, String tenantId) {
        try {
            String tokenUrl = microsoftOAuth2Properties.getAuthorityUrl() + tenantId + microsoftOAuth2Properties.getTokenPath();
            
            String requestBody = "client_id=" + URLEncoder.encode(clientId, StandardCharsets.UTF_8) +
                    "&client_secret=" + URLEncoder.encode(clientSecret, StandardCharsets.UTF_8) +
                    "&scope=https://graph.microsoft.com/.default" +
                    "&grant_type=client_credentials";
            
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(tokenUrl))
                    .header(MicrosoftConstants.HEADER_CONTENT_TYPE, MicrosoftConstants.CONTENT_TYPE_FORM_URLENCODED)
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .timeout(java.time.Duration.ofSeconds(30))
                    .build();
            
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            
            int statusCode = response.statusCode();
            if (statusCode == 401 || statusCode == 403) {
                log.error("Microsoft credentials validation failed: Unauthorized/Forbidden (HTTP {})", statusCode);
                return false;
            }
            
            if (statusCode == 200) {
                String responseBody = response.body();
                if (responseBody != null && responseBody.contains(MicrosoftConstants.RESPONSE_KEY_ACCESS_TOKEN)) {
                    log.info("Microsoft credentials validated successfully");
                    return true;
                }
            }
            
            return statusCode == 200;
            
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            log.error("Interrupted while validating Microsoft credentials", e);
            return false;
        } catch (Exception e) {
            log.error("Microsoft credentials validation failed: {}", e.getMessage());
            return false;
        }
    }
    
    /**
     * Sets AuthenticatorAppConfig fields from DTO.
     */
    private void setAuthenticatorAppConfigFields(AuthenticatorAppConfig config, AuthenticatorAppConfigDto dto) {
        if (dto.getProviderId() != null) {
            config.setProviderId(dto.getProviderId());
        }
        config.setClientId(dto.getClientId());
        config.setClientSecret(dto.getClientSecret());
        config.setIdpUrl(dto.getIdpUrl());
        config.setRedirectUrl(dto.getRedirectUrl());
        config.setTenantId(dto.getTenantId());
        if (dto.getAuthProtocol() != null) {
            config.setAuthProtocol(dto.getAuthProtocol());
        }
        config.setUserEmail(dto.getUserEmail());
    }
}

