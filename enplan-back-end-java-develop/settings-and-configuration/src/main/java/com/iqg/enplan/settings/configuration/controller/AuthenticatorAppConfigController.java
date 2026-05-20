package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.AuthenticatorAppConfigDto;
import com.iqg.enplan.settings.configuration.dto.AuthenticatorAppValidationRequest;
import com.iqg.enplan.settings.configuration.dto.SsoAuthenticationRequest;
import com.iqg.enplan.settings.configuration.dto.SsoAuthenticationResponse;
import com.iqg.enplan.settings.configuration.dto.SsoValidationResponse;
import com.iqg.enplan.settings.configuration.exception.SsoAuthenticationException;
import com.iqg.enplan.settings.configuration.exception.SsoConfigurationException;
import com.iqg.enplan.settings.configuration.model.AuthenticatorAppConfig;
import com.iqg.enplan.settings.configuration.service.AuthenticatorAppConfigService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * REST controller for Authenticator App Configuration management.
 * 
 * This controller manages Authenticator App configuration and provides authorization endpoints
 * that use the authenticator_app_config table.
 * 
 * Endpoints:
 * - GET /api/authenticator-app/authorize/{provider} - Uses authenticator_app_config table
 * - GET /api/sso/auth/authorize/{provider} - Uses sso_config table (different endpoint)
 * 
 * Base path: /api/authenticator-app
 */
@Slf4j
@RestController
@RequestMapping("/api/authenticator-app")
public class AuthenticatorAppConfigController {

    private final AuthenticatorAppConfigService service;

    public AuthenticatorAppConfigController(AuthenticatorAppConfigService service) {
        this.service = service;
    }

    /**
     * Create or update Authenticator App configuration
     * POST /api/authenticator-app
     */
    @PostMapping
    public ResponseEntity<Map<String, Object>> saveConfig(@Valid @RequestBody AuthenticatorAppConfigDto dto) {
        try {
            log.info("Received request to save Authenticator App configuration for provider ID: {}", dto.getProviderId());
            AuthenticatorAppConfig saved = service.save(dto);
            log.info("Authenticator App configuration successfully saved to database with config ID: {}", saved.getConfigId());
            
            Map<String, Object> response = new HashMap<>();
            response.put(ControllerConstants.KEY_SUCCESS, true);
            response.put(ControllerConstants.KEY_MESSAGE, "Authenticator App configuration saved to database successfully");
            response.put(ControllerConstants.KEY_DATA, saved);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            log.error("Validation error saving Authenticator App config: {}", e.getMessage());
            return ResponseEntity.badRequest().body(createErrorResponse(e.getMessage()));
        } catch (Exception e) {
            log.error("Error saving Authenticator App config: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(createErrorResponse("Error saving configuration to database: " + e.getMessage()));
        }
    }

    /**
     * Get Authenticator App configuration by ID
     * GET /api/authenticator-app/{id}
     * Fetches from authenticator_app_config table only
     */
    @GetMapping("/{id}")
    public ResponseEntity<AuthenticatorAppConfig> getConfig(@PathVariable Long id) {
        log.info("Fetching Authenticator App configuration from authenticator_app_config table with ID: {}", id);
        Optional<AuthenticatorAppConfig> optionalConfig = service.getById(id);
        if (optionalConfig.isPresent()) {
            log.info("Authenticator App configuration found in authenticator_app_config table with ID: {}", id);
        } else {
            log.warn("Authenticator App configuration not found in authenticator_app_config table with ID: {}", id);
        }
        return optionalConfig.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    /**
     * Get Authenticator App configuration by Provider ID
     * GET /api/authenticator-app/provider/{providerId}
     * Fetches from authenticator_app_config table only
     */
    @GetMapping("/provider/{providerId}")
    public ResponseEntity<AuthenticatorAppConfig> getConfigByProviderId(@PathVariable Long providerId) {
        log.info("Fetching Authenticator App configuration from authenticator_app_config table with Provider ID: {}", providerId);
        Optional<AuthenticatorAppConfig> optionalConfig = service.getByProviderId(providerId);
        if (optionalConfig.isPresent()) {
            log.info("Authenticator App configuration found in authenticator_app_config table with Provider ID: {}", providerId);
        } else {
            log.warn("Authenticator App configuration not found in authenticator_app_config table with Provider ID: {}", providerId);
        }
        return optionalConfig.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    /**
     * Get all Authenticator App configurations
     * GET /api/authenticator-app
     * Fetches from authenticator_app_config table only
     */
    @GetMapping
    public List<AuthenticatorAppConfig> getAll() {
        log.info("Fetching all Authenticator App configurations from authenticator_app_config table");
        List<AuthenticatorAppConfig> configs = service.getAll();
        log.info("Found {} Authenticator App configuration(s) in authenticator_app_config table", configs.size());
        return configs;
    }

    /**
     * Update Authenticator App configuration
     * PUT /api/authenticator-app/{id}
     */
    @PutMapping("/{id}")
    public ResponseEntity<Map<String, Object>> updateConfig(@PathVariable Long id, @Valid @RequestBody AuthenticatorAppConfigDto dto) {
        try {
            log.info("Received request to update Authenticator App configuration with ID: {}", id);
            AuthenticatorAppConfig updated = service.update(id, dto);
            log.info("Authenticator App configuration successfully updated in database with config ID: {}", updated.getConfigId());
            
            Map<String, Object> response = new HashMap<>();
            response.put(ControllerConstants.KEY_SUCCESS, true);
            response.put(ControllerConstants.KEY_MESSAGE, "Authenticator App configuration updated in database successfully");
            response.put(ControllerConstants.KEY_DATA, updated);
            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException e) {
            log.error("Validation error updating Authenticator App config: {}", e.getMessage());
            return ResponseEntity.badRequest().body(createErrorResponse(e.getMessage()));
        } catch (Exception e) {
            log.error("Error updating Authenticator App config: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(createErrorResponse("Error updating configuration: " + e.getMessage()));
        }
    }

    /**
     * Delete Authenticator App configuration
     * DELETE /api/authenticator-app/{id}
     */
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> deleteConfig(@PathVariable Long id) {
        try {
            service.delete(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalArgumentException e) {
            log.error("Error deleting Authenticator App config: {}", e.getMessage());
            return ResponseEntity.notFound().build();
        } catch (Exception e) {
            log.error("Error deleting Authenticator App config: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(createErrorResponse("Error deleting configuration: " + e.getMessage()));
        }
    }

    /**
     * Get authorization URL using Authenticator App configuration
     * GET /api/authenticator-app/authorize/{provider}
     * 
     * This endpoint uses the authenticator_app_config table (NOT sso_config table).
     * For SSO config authorization, use: GET /api/sso/auth/authorize/{provider}
     * 
     * @param provider the provider name (e.g., "microsoft")
     * @param redirectUri optional redirect URI (uses config if not provided)
     * @param state optional state parameter
     * @param protocol optional protocol (oauth2, saml2, etc.)
     * @return authorization URL
     */
    @GetMapping("/authorize/{provider}")
    public ResponseEntity<Map<String, Object>> getAuthorizationUrl(
            @PathVariable String provider,
            @RequestParam(required = false) String redirectUri,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String protocol) {
        try {
            log.info("Getting authorization URL from AuthenticatorAppConfig for provider: {}", provider);
            
            // Map provider name to provider ID (Microsoft = 1)
            Long providerId;
            if (ControllerConstants.PROVIDER_MICROSOFT.equalsIgnoreCase(provider)) {
                providerId = ControllerConstants.PROVIDER_ID_MICROSOFT;
            } else {
                return ResponseEntity.badRequest().body(createErrorResponse(
                    "Unsupported provider: " + provider + ". Currently only 'microsoft' is supported."));
            }
            
            String authorizationUrl = service.getAuthorizationUrl(providerId, redirectUri, state, protocol);
            
            Map<String, Object> response = new HashMap<>();
            response.put("authorizationUrl", authorizationUrl);
            response.put(ControllerConstants.PARAM_PROVIDER, provider);
            response.put("source", ControllerConstants.SOURCE_AUTHENTICATOR_APP_CONFIG);
            
            log.info("Authorization URL generated successfully from AuthenticatorAppConfig for provider: {}", provider);
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            log.error("Error generating authorization URL from AuthenticatorAppConfig: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(createErrorResponse("Error generating authorization URL: " + e.getMessage()));
        }
    }

    /**
     * Validate Authenticator App configuration
     * POST /api/authenticator-app/validate
     * 
     * Validates the Authenticator App configuration including credentials, endpoints, and user email.
     * 
     * @param request the validation request containing configuration details
     * @return validation response with results and any issues found
     */
    @PostMapping("/validate")
    public ResponseEntity<SsoValidationResponse> validateConfiguration(
            @Valid @RequestBody AuthenticatorAppValidationRequest request) {
        try {
            log.info("Validating Authenticator App configuration for provider ID: {}, user email: {}", 
                    request.getProviderId(), request.getUserEmail());
            
            SsoValidationResponse response = service.validateConfiguration(request);
            
            if (response.isValid()) {
                log.info("Validation successful for Authenticator App configuration");
                return ResponseEntity.ok(response);
            } else {
                log.warn("Validation failed for Authenticator App configuration. Errors: {}", 
                        response.getErrors().size());
                return ResponseEntity.badRequest().body(response);
            }
            
        } catch (SsoConfigurationException e) {
            log.error("Configuration validation failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(
                    SsoValidationResponse.failed(
                            getProviderName(request.getProviderId()), 
                            e.getMessage(), 
                            null));
        } catch (Exception e) {
            log.error("Unexpected error during validation", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                    SsoValidationResponse.failed(
                            getProviderName(request.getProviderId()),
                            ControllerConstants.MSG_INTERNAL_SERVER_ERROR + ": " + e.getMessage(), 
                            null));
        }
    }
    
    /**
     * Authenticate using Authenticator App configuration
     * POST /api/authenticator-app/authenticate
     * 
     * This endpoint uses the authenticator_app_config table (NOT sso_config table).
     * For SSO config authentication, use: POST /api/sso/auth/authenticate
     * 
     * @param request the authentication request with authorization code
     * @param httpRequest the HTTP request for extracting client information
     * @return authentication response with user details and tokens
     */
    @PostMapping("/authenticate")
    public ResponseEntity<SsoAuthenticationResponse> authenticate(
            @Valid @RequestBody SsoAuthenticationRequest request,
            HttpServletRequest httpRequest) {
        try {
            log.info("Authenticating using AuthenticatorAppConfig for provider: {}", request.getProvider());
            
            // Add client information to request
            request.setClientIpAddress(getClientIpAddress(httpRequest));
            request.setUserAgent(httpRequest.getHeader(ControllerConstants.HEADER_USER_AGENT));
            
            SsoAuthenticationResponse response = service.authenticate(request);
            
            if (response.isSuccess()) {
                log.info("Authentication successful using AuthenticatorAppConfig for provider: {}", request.getProvider());
                return ResponseEntity.ok(response);
            } else {
                log.warn("Authentication failed using AuthenticatorAppConfig for provider: {}", request.getProvider());
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }
            
        } catch (SsoAuthenticationException e) {
            log.error("Authentication failed: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    SsoAuthenticationResponse.failed(ControllerConstants.ERROR_AUTH_FAILED, e.getMessage(), null));
        } catch (SsoConfigurationException e) {
            log.error("Configuration error during authentication: {}", e.getMessage());
            return ResponseEntity.badRequest().body(
                    SsoAuthenticationResponse.failed(ControllerConstants.ERROR_CONFIG, e.getMessage(), null));
        } catch (Exception e) {
            log.error("Unexpected error during authentication", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                    SsoAuthenticationResponse.failed(ControllerConstants.ERROR_INTERNAL, 
                        ControllerConstants.MSG_INTERNAL_SERVER_ERROR + ": " + e.getMessage(), null));
        }
    }
    
    /**
     * Gets the provider name from provider ID.
     */
    private String getProviderName(Long providerId) {
        if (providerId == null) {
            return "unknown";
        }
        if (providerId.equals(1L)) {
            return "microsoft";
        }
        return "unknown";
    }
    
    /**
     * Extracts the client IP address from the HTTP request.
     */
    private String getClientIpAddress(HttpServletRequest request) {
        String xForwardedFor = request.getHeader(ControllerConstants.HEADER_X_FORWARDED_FOR);
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        
        String xRealIp = request.getHeader(ControllerConstants.HEADER_X_REAL_IP);
        if (xRealIp != null && !xRealIp.isEmpty()) {
            return xRealIp;
        }
        
        return request.getRemoteAddr();
    }

    private Map<String, Object> createErrorResponse(String message) {
        Map<String, Object> response = new HashMap<>();
        response.put(ControllerConstants.KEY_SUCCESS, false);
        response.put(ControllerConstants.KEY_MESSAGE, message);
        return response;
    }
}



