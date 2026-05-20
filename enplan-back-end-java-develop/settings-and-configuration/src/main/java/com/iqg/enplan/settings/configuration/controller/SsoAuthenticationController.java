package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.*;
import com.iqg.enplan.settings.configuration.exception.SsoAuthenticationException;
import com.iqg.enplan.settings.configuration.exception.SsoConfigurationException;
import com.iqg.enplan.settings.configuration.service.SsoAuthenticationService;
import com.iqg.enplan.settings.configuration.service.impl.MicrosoftSsoAuthenticationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import com.iqg.enplan.settings.configuration.controller.ControllerConstants;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

/**
 * REST controller for handling SSO authentication operations.
 * Provides endpoints for SSO configuration validation, authentication,
 * token management, and OAuth2 flow handling.
 */
@Slf4j
@RestController
@RequestMapping("/api/sso/auth")
@Tag(name = "SSO Authentication", description = "Endpoints for SSO authentication and validation")
public class SsoAuthenticationController {

    private final Map<String, SsoAuthenticationService> ssoServices;

    @Autowired
    public SsoAuthenticationController(
            @Qualifier("microsoftSsoAuthenticationService") SsoAuthenticationService microsoftService,
            @Qualifier("googleSsoAuthenticationService") SsoAuthenticationService googleService) {
        this.ssoServices = new HashMap<>();
        this.ssoServices.put("microsoft", microsoftService);
        this.ssoServices.put("google", googleService);
    }

    /**
     * Validates SSO configuration for a specific provider.
     *
     * @param request the validation request containing provider configuration
     * @return validation response with results and any issues found
     */
    @PostMapping("/validate")
    @Operation(summary = "Validate SSO Configuration",
            description = "Validates the SSO configuration for a specific provider")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Validation completed successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid request or configuration"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<SsoValidationResponse> validateConfiguration(
            @Valid @RequestBody SsoValidationRequest request) {
        try {
            log.info("Validating SSO configuration for provider: {}", request.getProvider());

            SsoAuthenticationService service = getSsoService(request.getProvider());
            SsoValidationResponse response = service.validateSsoConfiguration(request);

            return ResponseEntity.ok(response);
        } catch (SsoConfigurationException e) {
            log.error("Configuration validation failed: {}", e.getMessage());
            return ResponseEntity.badRequest().body(
                    SsoValidationResponse.failed(request.getProvider(), e.getMessage(), null));
        } catch (Exception e) {
            log.error("Unexpected error during validation", e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                    SsoValidationResponse.failed(request.getProvider(), ControllerConstants.MSG_INTERNAL_SERVER_ERROR, null));
        }
    }

    /**
     * Authenticates a user using SSO.
     * Supports both JSON (for manual API calls) and form data (for SAML callbacks from providers).
     *
     * @param request the authentication request (for JSON requests)
     * @param httpRequest the HTTP request for extracting client information
     * @return authentication response with user details and tokens
     */
    @PostMapping(value = "/authenticate", consumes = {"application/json", "application/x-www-form-urlencoded"})
    @Operation(summary = "Authenticate via SSO",
            description = "Authenticates a user using the specified SSO provider. Supports both JSON (for manual calls) and form data (for SAML callbacks).")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Authentication successful"),
            @ApiResponse(responseCode = "401", description = "Authentication failed"),
            @ApiResponse(responseCode = "400", description = "Invalid request"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<SsoAuthenticationResponse> authenticate(
            @RequestBody(required = false) SsoAuthenticationRequest request,
            @RequestParam(required = false) String samlResponse,
            @RequestParam(required = false) String relayState,
            HttpServletRequest httpRequest) {
        try {
            SsoAuthenticationRequest authRequest = processAuthenticationRequest(request, samlResponse, relayState, httpRequest);
            
            if (authRequest == null) {
                return ResponseEntity.badRequest().body(
                        SsoAuthenticationResponse.failed("INVALID_REQUEST",
                                "Invalid request format", null));
            }

            return performAuthentication(authRequest, httpRequest);
        } catch (SsoAuthenticationException e) {
            return handleSsoAuthenticationException(e);
        } catch (SsoConfigurationException e) {
            return handleSsoConfigurationException(e);
        } catch (Exception e) {
            return handleSsoException(e, "authentication");
        }
    }
    
    private SsoAuthenticationRequest processAuthenticationRequest(
            SsoAuthenticationRequest request, String samlResponse, String relayState, HttpServletRequest httpRequest) {
        String contentType = httpRequest.getContentType();
        if (contentType != null && contentType.contains("application/x-www-form-urlencoded")) {
            return processSamlRequest(samlResponse, relayState, httpRequest);
        } else {
            return processJsonRequest(request);
        }
    }
    
    private SsoAuthenticationRequest processSamlRequest(String samlResponse, String relayState, HttpServletRequest httpRequest) {
        log.info("Processing SAML authentication request (form data)");
        
        String samlResponseValue = extractSamlResponse(samlResponse, httpRequest);
        if (samlResponseValue == null || samlResponseValue.trim().isEmpty()) {
            log.error("SAMLResponse parameter is missing from form data");
            return null;
        }
        
        String providerValue = determineProvider(httpRequest);
        SsoAuthenticationRequest authRequest = new SsoAuthenticationRequest();
        authRequest.setProvider(providerValue);
        authRequest.setClientIpAddress(getClientIpAddress(httpRequest));
        authRequest.setUserAgent(httpRequest.getHeader(ControllerConstants.HEADER_USER_AGENT));
        
        Map<String, String> additionalParams = new HashMap<>();
        additionalParams.put(ControllerConstants.PARAM_SAML_RESPONSE, samlResponseValue);
        if (relayState != null && !relayState.trim().isEmpty()) {
            additionalParams.put("RelayState", relayState);
        }
        authRequest.setAdditionalParams(additionalParams);
        
        log.info("Processing SAML authentication for provider: {}", providerValue);
        return authRequest;
    }
    
    private String extractSamlResponse(String samlResponse, HttpServletRequest httpRequest) {
        if (samlResponse != null && !samlResponse.trim().isEmpty()) {
            return samlResponse;
        }
        String response = httpRequest.getParameter(ControllerConstants.PARAM_SAML_RESPONSE);
        if (response == null) {
            response = httpRequest.getParameter("samlResponse");
        }
        return response;
    }
    
    private String determineProvider(HttpServletRequest httpRequest) {
        String providerValue = ControllerConstants.PROVIDER_MICROSOFT;
        String requestUri = httpRequest.getRequestURI();
        if (requestUri.contains("/authenticate")) {
            String providerParam = httpRequest.getParameter(ControllerConstants.PARAM_PROVIDER);
            if (providerParam != null && !providerParam.trim().isEmpty()) {
                providerValue = providerParam;
            }
        }
        return providerValue;
    }
    
    private SsoAuthenticationRequest processJsonRequest(SsoAuthenticationRequest request) {
        if (request == null) {
            return null;
        }
        log.info("Processing SSO authentication request for provider: {}", request.getProvider());
        return request;
    }
    
    private ResponseEntity<SsoAuthenticationResponse> performAuthentication(
            SsoAuthenticationRequest authRequest, HttpServletRequest httpRequest) {
        authRequest.setClientIpAddress(getClientIpAddress(httpRequest));
        authRequest.setUserAgent(httpRequest.getHeader(ControllerConstants.HEADER_USER_AGENT));

        SsoAuthenticationService service = getSsoService(authRequest.getProvider());
        SsoAuthenticationResponse response = service.authenticate(authRequest);

        if (response.isSuccess()) {
            return ResponseEntity.ok(response);
        } else {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }
    }

    /**
     * Gets the authorization URL for initiating OAuth2 flow.
     *
     * @param provider the SSO provider name
     * @param redirectUri the redirect URI for OAuth2 callback (optional - will use database config if not provided)
     * @param state optional state parameter for security
     * @return authorization URL
     */
    @GetMapping("/authorize/{provider}")
    @Operation(summary = "Get Authorization URL",
            description = "Gets the authorization URL to initiate OAuth2/SAML flow. Redirect URI can be provided as query parameter or will be taken from database configuration.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Authorization URL generated successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid provider or request"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Map<String, String>> getAuthorizationUrl(
            @PathVariable String provider,
            @RequestParam(required = false) String redirectUri,
            @RequestParam(required = false) String state,
            @RequestParam(required = false) String protocol) {
        try {
            log.info("Generating authorization URL for provider: {}, protocol: {}", provider, protocol);

            SsoAuthenticationService service = getSsoService(provider);
            String authUrl = service.getAuthorizationUrl(provider, redirectUri, state, protocol);

            Map<String, String> response = new HashMap<>();
            response.put("authorizationUrl", authUrl);
            response.put("provider", provider);

            return ResponseEntity.ok(response);
        } catch (SsoConfigurationException e) {
            log.error("Failed to generate authorization URL: {}", e.getMessage());
            Map<String, String> error = new HashMap<>();
            error.put(ControllerConstants.KEY_ERROR, e.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            log.error("Unexpected error generating authorization URL", e);
            Map<String, String> error = new HashMap<>();
            error.put(ControllerConstants.KEY_ERROR, ControllerConstants.MSG_INTERNAL_SERVER_ERROR);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Handles OAuth2 callback from the SSO provider.
     *
     * @param provider the SSO provider name
     * @param code the authorization code from the provider
     * @param state the state parameter for security validation
     * @param redirectUri the redirect URI used in the authorization request
     * @return authentication response with user details and tokens
     */
    @GetMapping("/callback/{provider}")
    @Operation(summary = "Handle OAuth2 Callback",
            description = "Handles the OAuth2 callback from the SSO provider")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Callback handled successfully"),
            @ApiResponse(responseCode = "401", description = "Authentication failed"),
            @ApiResponse(responseCode = "400", description = "Invalid callback parameters"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<SsoAuthenticationResponse> handleCallback(
            @PathVariable String provider,
            @RequestParam String code,
            @RequestParam(required = false) String state,
            @RequestParam String redirectUri) {
        try {
            log.info("Handling OAuth2 callback for provider: {}", provider);

            SsoAuthenticationService service = getSsoService(provider);
            SsoAuthenticationResponse response = service.handleOAuth2Callback(provider, code, state, redirectUri);

            if (response.isSuccess()) {
                return ResponseEntity.ok(response);
            } else {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }
        } catch (SsoAuthenticationException e) {
            log.error("Callback handling failed: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    SsoAuthenticationResponse.failed("CALLBACK_FAILED", e.getMessage(), null));
        } catch (SsoConfigurationException e) {
            return handleSsoConfigurationException(e);
        } catch (Exception e) {
            return handleSsoException(e, "callback");
        }
    }

    /**
     * Handles SAML callback from Azure AD (or other SAML providers).
     * Azure AD sends SAML responses via POST with form data (application/x-www-form-urlencoded).
     *
     * @param provider the SSO provider name
     * @param samlResponse the base64-encoded SAML response from the provider
     * @param relayState optional relay state parameter
     * @param httpRequest the HTTP request for extracting client information
     * @return authentication response with user details and tokens
     */
    @PostMapping(value = "/saml-callback/{provider}", consumes = "application/x-www-form-urlencoded")
    @Operation(summary = "Handle SAML Callback",
            description = "Handles the SAML callback from the SSO provider. Azure AD sends SAML responses via POST with form data.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "SAML callback handled successfully"),
            @ApiResponse(responseCode = "401", description = "Authentication failed"),
            @ApiResponse(responseCode = "400", description = "Invalid SAML response"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<SsoAuthenticationResponse> handleSamlCallback(
            @PathVariable String provider,
            @RequestParam(required = false) String samlResponseParam,
            @RequestParam(required = false) String relayStateParam,
            HttpServletRequest httpRequest) {
        try {
            log.info("Handling SAML callback for provider: {}", provider);

            // SAMLResponse parameter name might be case-sensitive, try both
            String samlResponseValue = samlResponseParam;
            if (samlResponseValue == null || samlResponseValue.trim().isEmpty()) {
                // Try to get from request parameters (case-insensitive)
                samlResponseValue = httpRequest.getParameter(ControllerConstants.PARAM_SAML_RESPONSE);
                if (samlResponseValue == null) {
                    samlResponseValue = httpRequest.getParameter("samlResponse");
                }
            }

            if (samlResponseValue == null || samlResponseValue.trim().isEmpty()) {
                log.error("SAMLResponse parameter is missing from callback");
                return ResponseEntity.badRequest().body(
                        SsoAuthenticationResponse.failed("MISSING_SAML_RESPONSE",
                                "SAMLResponse parameter is required but was not provided in the callback", null));
            }

            log.debug("Received SAML response (length: {} characters)", samlResponseValue.length());

            // Create authentication request with SAML response
            SsoAuthenticationRequest authRequest = new SsoAuthenticationRequest();
            authRequest.setProvider(provider);
            authRequest.setClientIpAddress(getClientIpAddress(httpRequest));
            authRequest.setUserAgent(httpRequest.getHeader(ControllerConstants.HEADER_USER_AGENT));

            // Add SAML response to additional params
            Map<String, String> additionalParams = new HashMap<>();
            additionalParams.put(ControllerConstants.PARAM_SAML_RESPONSE, samlResponseValue);
            if (relayStateParam != null && !relayStateParam.trim().isEmpty()) {
                additionalParams.put("RelayState", relayStateParam);
            }
            authRequest.setAdditionalParams(additionalParams);

            // Process SAML authentication
            SsoAuthenticationService service = getSsoService(provider);
            SsoAuthenticationResponse response = service.authenticate(authRequest);

            if (response.isSuccess()) {
                log.info("SAML authentication successful for provider: {}", provider);
                return ResponseEntity.ok(response);
            } else {
                log.warn("SAML authentication failed for provider: {}", provider);
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }
        } catch (SsoAuthenticationException e) {
            log.error("SAML callback handling failed: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    SsoAuthenticationResponse.failed("SAML_AUTH_FAILED", e.getMessage(), null));
        } catch (SsoConfigurationException e) {
            return handleSsoConfigurationException(e);
        } catch (Exception e) {
            return handleSsoException(e, "SAML callback");
        }
    }

    /**
     * Refreshes an access token using a refresh token.
     *
     * @param provider the SSO provider name
     * @param refreshToken the refresh token
     * @return new authentication response with refreshed tokens
     */
    @PostMapping("/refresh/{provider}")
    @Operation(summary = "Refresh Access Token",
            description = "Refreshes an access token using a refresh token")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Token refreshed successfully"),
            @ApiResponse(responseCode = "401", description = "Refresh failed - invalid or expired token"),
            @ApiResponse(responseCode = "400", description = "Invalid request"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<SsoAuthenticationResponse> refreshToken(
            @PathVariable String provider,
            @RequestParam String refreshToken) {
        try {
            log.info("Refreshing token for provider: {}", provider);

            SsoAuthenticationService service = getSsoService(provider);
            SsoAuthenticationResponse response = service.refreshToken(provider, refreshToken);

            return ResponseEntity.ok(response);
        } catch (SsoAuthenticationException e) {
            log.error("Token refresh failed: {}", e.getMessage());
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    SsoAuthenticationResponse.failed("REFRESH_FAILED", e.getMessage(), null));
        } catch (Exception e) {
            return handleSsoException(e, "token refresh");
        }
    }

    /**
     * Revokes an access token.
     *
     * @param provider the SSO provider name
     * @param accessToken the access token to revoke
     * @return success or failure response
     */
    @PostMapping("/revoke/{provider}")
    @Operation(summary = "Revoke Access Token",
            description = "Revokes an access token")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Token revoked successfully or provider doesn't support revocation"),
            @ApiResponse(responseCode = "400", description = "Invalid request"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Map<String, Object>> revokeToken(
            @PathVariable String provider,
            @RequestParam String accessToken) {
        try {
            log.info("Revoking token for provider: {}", provider);

            SsoAuthenticationService service = getSsoService(provider);
            boolean revoked = service.revokeToken(provider, accessToken);

            Map<String, Object> response = new HashMap<>();
            response.put("revoked", revoked);
            response.put(ControllerConstants.PARAM_PROVIDER, provider);
            response.put(ControllerConstants.KEY_MESSAGE, revoked ? "Token revoked successfully" :
                    "Token revocation not supported or failed");

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error during token revocation", e);
            Map<String, Object> error = new HashMap<>();
            error.put(ControllerConstants.KEY_ERROR, "Failed to revoke token");
            error.put(ControllerConstants.KEY_MESSAGE, e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Validates an access token.
     *
     * @param provider the SSO provider name
     * @param accessToken the access token to validate
     * @return validation result
     */
    @PostMapping("/validate-token/{provider}")
    @Operation(summary = "Validate Access Token",
            description = "Validates an access token with the SSO provider")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Validation completed"),
            @ApiResponse(responseCode = "400", description = "Invalid request"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Map<String, Object>> validateToken(
            @PathVariable String provider,
            @RequestParam String accessToken) {
        try {
            log.info("Validating token for provider: {}", provider);

            SsoAuthenticationService service = getSsoService(provider);
            boolean valid = service.validateToken(provider, accessToken);

            Map<String, Object> response = new HashMap<>();
            response.put("valid", valid);
            response.put(ControllerConstants.PARAM_PROVIDER, provider);

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            log.error("Error during token validation", e);
            Map<String, Object> error = new HashMap<>();
            error.put(ControllerConstants.KEY_ERROR, "Failed to validate token");
            error.put(ControllerConstants.KEY_MESSAGE, e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }

    /**
     * Gets the appropriate SSO service for the provider.
     *
     * @param provider the provider name
     * @return the SSO service implementation
     * @throws IllegalArgumentException if provider is not supported
     */
    private SsoAuthenticationService getSsoService(String provider) {
        SsoAuthenticationService service = ssoServices.get(provider.toLowerCase());
        if (service == null) {
            throw new IllegalArgumentException("Unsupported SSO provider: " + provider);
        }
        return service;
    }

    /**
     * Extracts the client IP address from the HTTP request.
     *
     * @param request the HTTP request
     * @return the client IP address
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
    
    /**
     * Handles SsoAuthenticationException.
     */
    private ResponseEntity<SsoAuthenticationResponse> handleSsoAuthenticationException(SsoAuthenticationException e) {
        log.error("Authentication failed: {}", e.getMessage());
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                SsoAuthenticationResponse.failed(ControllerConstants.ERROR_AUTH_FAILED, e.getMessage(), null));
    }
    
    /**
     * Handles SsoConfigurationException.
     */
    private ResponseEntity<SsoAuthenticationResponse> handleSsoConfigurationException(SsoConfigurationException e) {
        log.error("Configuration error: {}", e.getMessage());
        return ResponseEntity.badRequest().body(
                SsoAuthenticationResponse.failed(ControllerConstants.ERROR_CONFIG, e.getMessage(), null));
    }
    
    /**
     * Handles generic Exception for SSO operations.
     */
    private ResponseEntity<SsoAuthenticationResponse> handleSsoException(Exception e, String operation) {
        log.error("Unexpected error during {}", operation, e);
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(
                SsoAuthenticationResponse.failed(ControllerConstants.ERROR_INTERNAL, ControllerConstants.MSG_INTERNAL_SERVER_ERROR, null));
    }
}
