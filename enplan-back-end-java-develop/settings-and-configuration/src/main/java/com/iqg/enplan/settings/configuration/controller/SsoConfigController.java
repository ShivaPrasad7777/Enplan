package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.GoogleSsoConfigRequest;
import com.iqg.enplan.settings.configuration.dto.MicrosoftSsoConfigRequest;
import com.iqg.enplan.settings.configuration.dto.SsoConfigDto;
import com.iqg.enplan.settings.configuration.model.SsoConfig;
import com.iqg.enplan.settings.configuration.service.SsoConfigService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import com.iqg.enplan.settings.configuration.controller.ControllerConstants;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Slf4j
@RestController
@RequestMapping("/api/sso")
@Tag(name = "SSO Configuration", description = "Endpoints for managing SSO configurations")
public class SsoConfigController {
    private final SsoConfigService service;
    
    public SsoConfigController(SsoConfigService service) {
        this.service = service;
    }

    @GetMapping
    public List<SsoConfig> getAll() {
        return service.getAll();
    }
     @GetMapping("/by-name")
    public String getByName() {
       return "SsoConfigController getById";
    }

    @GetMapping("/status")
    public String getStatus() {
        return "SSO Configuration Service is running";
    }

    @GetMapping("/{id}")
    public ResponseEntity<SsoConfig> getById(@PathVariable Long id) {
        Optional<SsoConfig> ssoConfig = service.getById(id);
        return ssoConfig.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public SsoConfig create(@RequestBody SsoConfigDto dto) {
        return service.save(dto);
    }

    /**
     * Creates or updates Microsoft SSO configuration for both OAuth 2.0 and SAML 2.0.
     * Automatically resolves Microsoft provider and validates required fields based on protocol.
     *
     * @param request the Microsoft SSO configuration request
     * @return the saved SSO configuration
     */
    @PostMapping("/microsoft")
    @Operation(summary = "Save Microsoft SSO Configuration",
            description = "Creates or updates Microsoft SSO configuration for OAuth 2.0 or SAML 2.0. " +
                    "Automatically resolves provider and validates required fields based on protocol.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Configuration saved successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid request or validation failed"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Map<String, Object>> saveMicrosoftConfig(@Valid @RequestBody MicrosoftSsoConfigRequest request) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Received Microsoft SSO configuration request for protocol: {}", request.getAuthProtocol());
            
            SsoConfig savedConfig = service.saveMicrosoftConfig(request);
            
            Map<String, Object> response = BaseControllerUtil.mapSsoConfigToResponse(savedConfig);
            response.put(ControllerConstants.KEY_MESSAGE, "Microsoft SSO configuration saved successfully");
            
            return ResponseEntity.ok(response);
        }, "saving Microsoft SSO configuration");
    }

    /**
     * Creates or updates Google SSO configuration for OAuth 2.0.
     * Automatically resolves Google provider and validates required fields.
     *
     * @param request the Google SSO configuration request
     * @return the saved SSO configuration
     */
    @PostMapping("/google")
    @Operation(summary = "Save Google SSO Configuration",
            description = "Creates or updates Google SSO configuration for OAuth 2.0. " +
                    "Automatically resolves provider and validates required fields.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Configuration saved successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid request or validation failed"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Map<String, Object>> saveGoogleConfig(@Valid @RequestBody GoogleSsoConfigRequest request) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Received Google SSO configuration request for protocol: {}", request.getAuthProtocol());
            
            SsoConfig savedConfig = service.saveGoogleConfig(request);
            
            Map<String, Object> response = BaseControllerUtil.mapSsoConfigToResponse(savedConfig);
            response.put(ControllerConstants.KEY_MESSAGE, "Google SSO configuration saved successfully");
            
            return ResponseEntity.ok(response);
        }, "saving Google SSO configuration");
    }

    @PutMapping("/{id}")
    public ResponseEntity<SsoConfig> update(@PathVariable Long id, @RequestBody SsoConfigDto dto) {
        if (!service.getById(id).isPresent()) {
            return ResponseEntity.notFound().build();
        }
        dto.setConfigId(id);
        SsoConfig updated = service.save(dto);
        return ResponseEntity.ok(updated);
    }

    /**
     * Updates existing Microsoft SSO configuration for both OAuth 2.0 and SAML 2.0.
     * Requires the configuration to already exist (identified by configId).
     * Automatically resolves Microsoft provider and validates required fields based on protocol.
     *
     * @param configId the SSO configuration ID to update
     * @param request the Microsoft SSO configuration request
     * @return the updated SSO configuration
     */
    @PutMapping("/microsoft/{configId}")
    @Operation(summary = "Update Microsoft SSO Configuration",
            description = "Updates existing Microsoft SSO configuration for OAuth 2.0 or SAML 2.0. " +
                    "Requires the configuration to already exist. Automatically resolves provider and validates required fields based on protocol.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Configuration updated successfully"),
            @ApiResponse(responseCode = "404", description = "Configuration not found"),
            @ApiResponse(responseCode = "400", description = "Invalid request or validation failed"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Map<String, Object>> updateMicrosoftConfig(
            @PathVariable Long configId,
            @Valid @RequestBody MicrosoftSsoConfigRequest request) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Received Microsoft SSO configuration update request for configId: {}, protocol: {}", 
                    configId, request.getAuthProtocol());
            
            // Check if configuration exists
            Optional<SsoConfig> existingConfigOpt = service.getById(configId);
            if (existingConfigOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildErrorResponse(
                        "NOT_FOUND",
                        "Microsoft SSO configuration with ID " + configId + " not found. Use POST /api/sso/microsoft to create a new configuration."));
            }
            
            SsoConfig updatedConfig = service.updateMicrosoftConfig(configId, request);
            
            Map<String, Object> response = BaseControllerUtil.mapSsoConfigToResponse(updatedConfig);
            response.put(ControllerConstants.KEY_MESSAGE, "Microsoft SSO configuration updated successfully");
            
            return ResponseEntity.ok(response);
        }, "updating Microsoft SSO configuration");
    }

    /**
     * Updates existing Google SSO configuration for OAuth 2.0.
     * Requires the configuration to already exist (identified by configId).
     * Automatically resolves Google provider and validates required fields.
     *
     * @param configId the SSO configuration ID to update
     * @param request the Google SSO configuration request
     * @return the updated SSO configuration
     */
    @PutMapping("/google/{configId}")
    @Operation(summary = "Update Google SSO Configuration",
            description = "Updates existing Google SSO configuration for OAuth 2.0. " +
                    "Requires the configuration to already exist. Automatically resolves provider and validates required fields.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Configuration updated successfully"),
            @ApiResponse(responseCode = "404", description = "Configuration not found"),
            @ApiResponse(responseCode = "400", description = "Invalid request or validation failed"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Map<String, Object>> updateGoogleConfig(
            @PathVariable Long configId,
            @Valid @RequestBody GoogleSsoConfigRequest request) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Received Google SSO configuration update request for configId: {}, protocol: {}", 
                    configId, request.getAuthProtocol());
            
            // Check if configuration exists
            Optional<SsoConfig> existingConfigOpt = service.getById(configId);
            if (existingConfigOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildErrorResponse(
                        "NOT_FOUND",
                        "Google SSO configuration with ID " + configId + " not found. Use POST /api/sso/google to create a new configuration."));
            }
            
            SsoConfig updatedConfig = service.updateGoogleConfig(configId, request);
            
            Map<String, Object> response = BaseControllerUtil.mapSsoConfigToResponse(updatedConfig);
            response.put(ControllerConstants.KEY_MESSAGE, "Google SSO configuration updated successfully");
            
            return ResponseEntity.ok(response);
        }, "updating Google SSO configuration");
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!service.getById(id).isPresent()) {
            return ResponseEntity.notFound().build();
        }
        service.delete(id);
        return ResponseEntity.ok().build();
    }
}
