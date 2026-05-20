package com.iqg.enplan.settings.configuration.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.iqg.enplan.settings.configuration.config.MicrosoftGraphProperties;
import com.iqg.enplan.settings.configuration.exception.SsoConfigurationException;
import com.iqg.enplan.settings.configuration.model.AuthenticatorAppConfig;
import com.iqg.enplan.settings.configuration.repository.AuthenticatorAppConfigRepository;
import com.iqg.enplan.settings.configuration.util.MicrosoftConstants;
import com.iqg.enplan.settings.configuration.util.MicrosoftGraphUserUtil;
import com.microsoft.aad.msal4j.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.LocalDateTime;
import java.util.*;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;

/**
 * Service for Microsoft Authenticator MFA (Push Notifications and Number Matching)
 * 
 * This service handles Microsoft Authenticator-based multi-factor authentication
 * using Microsoft Graph API. It requires:
 * - Azure AD App Registration with appropriate permissions
 * - Microsoft Authenticator enabled in Azure AD
 * - Conditional Access policies configured (optional but recommended)
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class MicrosoftAuthenticatorMfaService {

    private static final String DEFAULT_SCOPE = "https://graph.microsoft.com/.default";
    
    private final AuthenticatorAppConfigRepository authenticatorAppConfigRepository;
    private final MicrosoftGraphProperties microsoftGraphProperties;

    private final HttpClient httpClient = HttpClient.newHttpClient();
    private final ObjectMapper objectMapper = new ObjectMapper();
    private final MicrosoftGraphUserUtil microsoftGraphUserUtil = new MicrosoftGraphUserUtil(httpClient, objectMapper);

    /**
     * Checks if a user has Microsoft Authenticator registered as an authentication method
     * 
     * @param userEmail User's email address
     * @param accessToken Valid Microsoft Graph API access token
     * @return true if user has Microsoft Authenticator registered, false otherwise
     */
    public boolean hasMicrosoftAuthenticatorRegistered(String userEmail, String accessToken) {
        // Get user ID from email
        String userId = getUserIdFromEmail(userEmail, accessToken);
        if (userId == null) {
            log.warn("Could not find user ID for email: {}", userEmail);
            return false;
        }

        // Use shared utility method to check authenticator registration
        MicrosoftGraphUserUtil util = new MicrosoftGraphUserUtil(httpClient, objectMapper, microsoftGraphProperties.getBaseUrl());
        return util.hasMicrosoftAuthenticatorRegistered(userId, accessToken);
    }

    /**
     * Gets an access token using client credentials flow for Microsoft Graph API
     * This token is used to make administrative calls to Microsoft Graph
     * 
     * @return Access token for Microsoft Graph API
     * @throws SsoConfigurationException if credentials are invalid or token cannot be obtained
     */
    public String getGraphApiAccessToken() throws SsoConfigurationException {
        try {
            AuthenticatorAppConfig config = getAuthenticatorAppConfig();
            String tenantId = extractTenantId(config);
            
            // Use configurable authority URL - for now using default, but should be injected via properties
            String authority = "https://login.microsoftonline.com/" + tenantId;
            
            ConfidentialClientApplication app = ConfidentialClientApplication.builder(
                    config.getClientId(),
                    ClientCredentialFactory.createFromSecret(config.getClientSecret()))
                    .authority(authority)
                    .build();

            ClientCredentialParameters parameters = ClientCredentialParameters.builder(
                    Collections.singleton(DEFAULT_SCOPE))
                    .build();

            CompletableFuture<IAuthenticationResult> future = app.acquireToken(parameters);
            IAuthenticationResult result = future.join();

            log.info("Successfully obtained Microsoft Graph API access token");
            return result.accessToken();
            
        } catch (Exception e) {
            log.error("Failed to obtain Microsoft Graph API access token: {}", e.getMessage(), e);
            throw new SsoConfigurationException("Failed to obtain Microsoft Graph API access token: " + e.getMessage(), e);
        }
    }

    /**
     * Validates that Microsoft Authenticator MFA is properly configured
     * 
     * @return Validation result with details
     */
    public Map<String, Object> validateConfiguration() {
        Map<String, Object> result = new HashMap<>();
        List<String> errors = new ArrayList<>();
        List<String> warnings = new ArrayList<>();
        
        try {
            AuthenticatorAppConfig config = getAuthenticatorAppConfig();
            
            // Check if credentials are present
            if (config.getClientId() == null || config.getClientId().trim().isEmpty()) {
                errors.add("Microsoft Client ID is not configured");
            }
            
            if (config.getClientSecret() == null || config.getClientSecret().trim().isEmpty()) {
                errors.add("Microsoft Client Secret is not configured");
            }
            
            if (config.getIdpUrl() == null || config.getIdpUrl().trim().isEmpty()) {
                errors.add("Microsoft IdP URL (Tenant ID) is not configured");
            }
            
            // Try to get an access token to validate credentials
            if (errors.isEmpty()) {
                validateCredentialsWithAccessToken(result, errors);
            }
            
            result.put("valid", errors.isEmpty());
            result.put("errors", errors);
            result.put("warnings", warnings);
            result.put("validatedAt", LocalDateTime.now());
            
        } catch (SsoConfigurationException e) {
            errors.add("Authenticator App configuration not found: " + e.getMessage());
            result.put("valid", false);
            result.put("errors", errors);
            result.put("warnings", warnings);
        }
        
        return result;
    }

    /**
     * Gets user ID from email address using Microsoft Graph API.
     * Uses MicrosoftGraphUserUtil to avoid code duplication.
     * 
     * @param userEmail User's email address
     * @param accessToken Microsoft Graph API access token
     * @return User ID (object ID) or null if not found
     */
    private String getUserIdFromEmail(String userEmail, String accessToken) {
        return microsoftGraphUserUtil.getUserIdFromEmail(userEmail, accessToken);
    }

    /**
     * Gets Authenticator App configuration from database
     * ONLY retrieves from authenticator_app_config table (no fallback to sso_config)
     * 
     * @throws SsoConfigurationException if configuration not found in authenticator_app_config table
     */
    private AuthenticatorAppConfig getAuthenticatorAppConfig() throws SsoConfigurationException {
        log.debug("Fetching Authenticator App configuration from authenticator_app_config table only (provider ID: 1)");
        // Get from authenticator_app_config table only
        // Using Microsoft provider ID constant
        Optional<AuthenticatorAppConfig> config = authenticatorAppConfigRepository.findByProviderId(MicrosoftConstants.MICROSOFT_PROVIDER_ID);
        if (config.isPresent()) {
            log.debug("Authenticator App configuration found in authenticator_app_config table");
            return config.get();
        }
        log.error("Authenticator App configuration not found in authenticator_app_config table");
        throw new SsoConfigurationException(
            "Authenticator App configuration not found in authenticator_app_config table. " +
            "Please configure Authenticator App first using POST /api/authenticator-app");
    }

    /**
     * Extracts tenant ID from IdP URL
     */
    private String extractTenantId(AuthenticatorAppConfig config) {
        String idpUrl = config.getIdpUrl();
        if (idpUrl != null && idpUrl.contains("login.microsoftonline.com/")) {
            String[] parts = idpUrl.split("/");
            for (int i = 0; i < parts.length - 1; i++) {
                if (parts[i].contains("login.microsoftonline.com")) {
                    return parts[i + 1];
                }
            }
        }
        return "common";
    }
    
    private void validateCredentialsWithAccessToken(Map<String, Object> result, List<String> errors) {
        try {
            String accessToken = getGraphApiAccessToken();
            if (accessToken != null && !accessToken.isEmpty()) {
                result.put("credentialsValid", true);
                result.put("message", "Microsoft Authenticator MFA configuration is valid");
            } else {
                errors.add("Failed to obtain access token - credentials may be invalid");
            }
        } catch (Exception e) {
            errors.add("Failed to validate credentials: " + e.getMessage());
        }
    }
}


