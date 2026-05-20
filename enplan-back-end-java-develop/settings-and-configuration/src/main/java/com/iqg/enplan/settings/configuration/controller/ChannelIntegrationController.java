package com.iqg.enplan.settings.configuration.controller;

import com.iqg.enplan.settings.configuration.dto.ChannelIntegrationConfigDto;
import com.iqg.enplan.settings.configuration.dto.SendNotificationRequest;
import com.iqg.enplan.settings.configuration.dto.TestNotificationRequest;
import com.iqg.enplan.settings.configuration.dto.ValidateCredentialsRequest;
import com.iqg.enplan.settings.configuration.model.ChannelIntegrationConfig;
import com.iqg.enplan.settings.configuration.service.ChannelIntegrationService;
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

/**
 * Controller for Channel Integration Management
 * Supports Slack and Microsoft Teams integrations
 */
@Slf4j
@RestController
@RequestMapping("/api/channel-integration")
@Tag(name = "Channel Integration", description = "Endpoints for managing Slack and Microsoft Teams integrations")
public class ChannelIntegrationController {
    
    private final ChannelIntegrationService service;
    
    public ChannelIntegrationController(ChannelIntegrationService service) {
        this.service = service;
    }
    
    /**
     * Save or update channel integration configuration
     * POST /api/channel-integration/config
     */
    @PostMapping("/config")
    @Operation(summary = "Save Channel Integration Configuration",
            description = "Creates or updates channel integration configuration for Slack or Microsoft Teams")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Configuration saved successfully"),
            @ApiResponse(responseCode = "400", description = "Invalid request or validation failed"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Map<String, Object>> saveConfig(@Valid @RequestBody ChannelIntegrationConfigDto dto) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            log.info("Received channel integration configuration request. Provider: {}", dto.getProvider());
            
            ChannelIntegrationConfig savedConfig = service.saveConfig(dto);
            
            Map<String, Object> response = BaseControllerUtil.buildSuccessResponse(
                "Channel integration configuration saved successfully");
            response.put("id", savedConfig.getId());
            response.put(ControllerConstants.PARAM_PROVIDER, savedConfig.getProvider());
            
            return ResponseEntity.ok(response);
        }, "saving channel integration configuration");
    }
    
    /**
     * Get all active configurations
     * GET /api/channel-integration/config
     */
    @GetMapping("/config")
    @Operation(summary = "Get All Active Configurations",
            description = "Retrieves all active channel integration configurations with all fields. Sensitive credentials are masked.")
    public ResponseEntity<Map<String, Object>> getAllConfigs() {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            List<ChannelIntegrationConfig> configs = service.getAllActive();
            
            List<Map<String, Object>> configList = configs.stream()
                .map(this::buildConfigMap)
                .toList();
            
            Map<String, Object> response = BaseControllerUtil.buildSuccessResponse(
                "Configurations retrieved successfully", configList);
            response.put("count", configList.size());
            return ResponseEntity.ok(response);
        }, "retrieving configurations");
    }
    
    /**
     * Builds a configuration map with all fields, masking sensitive credentials
     */
    private Map<String, Object> buildConfigMap(ChannelIntegrationConfig config) {
        Map<String, Object> configMap = new HashMap<>();
        
        // Basic fields
        configMap.put("id", config.getId());
        configMap.put("provider", config.getProvider());
        configMap.put("isActive", config.getIsActive());
        configMap.put("createdAt", config.getCreatedAt());
        configMap.put("updatedAt", config.getUpdatedAt());
        
        // Common fields
        configMap.put("webhookUrl", config.getWebhookUrl());
        
        // Microsoft Teams specific fields
        configMap.put("tenantId", config.getTenantId());
        configMap.put("clientId", config.getClientId());
        // Mask client secret - show only if present (indicate it's masked)
        if (config.getClientSecret() != null && !config.getClientSecret().trim().isEmpty()) {
            configMap.put("clientSecret", maskSensitiveValue(config.getClientSecret()));
            configMap.put("hasClientSecret", true);
        } else {
            configMap.put("clientSecret", null);
            configMap.put("hasClientSecret", false);
        }
        configMap.put("channelName", config.getChannelName());
        
        // Slack specific fields
        configMap.put("channelId", config.getChannelId());
        configMap.put("workspaceName", config.getWorkspaceName());
        // Mask OAuth token - show only if present (indicate it's masked)
        if (config.getOauthToken() != null && !config.getOauthToken().trim().isEmpty()) {
            configMap.put("oauthToken", maskSensitiveValue(config.getOauthToken()));
            configMap.put("hasOauthToken", true);
        } else {
            configMap.put("oauthToken", null);
            configMap.put("hasOauthToken", false);
        }
        
        return configMap;
    }
    
    /**
     * Masks sensitive values (shows first 4 and last 4 characters)
     */
    private String maskSensitiveValue(String value) {
        if (value == null || value.trim().isEmpty()) {
            return null;
        }
        if (value.length() <= 8) {
            return "****";
        }
        return value.substring(0, 4) + "****" + value.substring(value.length() - 4);
    }
    
    /**
     * Get configuration by provider
     * GET /api/channel-integration/config/{provider}
     */
    @GetMapping("/config/{provider}")
    @Operation(summary = "Get Configuration by Provider",
            description = "Retrieves active configuration for a specific provider (SLACK or TEAMS) with all fields. Sensitive credentials are masked.")
    public ResponseEntity<Map<String, Object>> getConfigByProvider(@PathVariable String provider) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            Optional<ChannelIntegrationConfig> configOpt = service.getByProvider(provider);
            
            if (configOpt.isPresent()) {
                Map<String, Object> configMap = buildConfigMap(configOpt.get());
                return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                    "Configuration retrieved successfully", configMap));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(BaseControllerUtil.buildNotFoundResponse(
                        "Configuration not found for provider: " + provider));
            }
        }, "retrieving configuration");
    }
    
    /**
     * Validate credentials from request body
     * POST /api/channel-integration/validate/{provider}
     */
    @PostMapping("/validate/{provider}")
    @Operation(summary = "Validate Credentials (from request body)",
            description = "Validates credentials provided in request body for a specific provider. Validates all fields including format and actual connection.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Validation completed"),
            @ApiResponse(responseCode = "400", description = "Validation failed or invalid request"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Map<String, Object>> validateCredentials(
            @PathVariable String provider,
            @Valid @RequestBody ValidateCredentialsRequest request) {
        return BaseControllerUtil.executeWithCustomErrorHandling(() -> {
            log.info("Validating credentials for provider: {} from request body", provider);
            
            // Ensure provider in path matches provider in body
            if (!provider.equalsIgnoreCase(request.getProvider())) {
                return ResponseEntity.badRequest()
                    .body(BaseControllerUtil.buildErrorResponse(
                        ControllerConstants.ERROR_VALIDATION,
                        "Provider in path (" + provider + ") does not match provider in body (" + request.getProvider() + ")"));
            }
            
            boolean isValid = service.validateCredentialsFromRequest(request);
            
            return ResponseEntity.ok(BaseControllerUtil.buildValidationResponse(
                isValid,
                "Credentials validated successfully for " + provider,
                "Credential validation failed for " + provider));
        }, BaseControllerUtil.VALIDATION_EXCEPTION_HANDLER);
    }
    
    /**
     * Validate credentials from request body (for frontend validation before saving)
     * POST /api/channel-integration/validate
     */
    @PostMapping("/validate")
    @Operation(summary = "Validate Credentials (from request body)",
            description = "Validates credentials provided in request body. Useful for frontend validation before saving.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Validation completed"),
            @ApiResponse(responseCode = "400", description = "Validation failed or invalid request"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Map<String, Object>> validateCredentialsFromBody(@Valid @RequestBody ValidateCredentialsRequest request) {
        return BaseControllerUtil.executeWithCustomErrorHandling(() -> {
            log.info("Validating credentials from request body for provider: {}", request.getProvider());
            
            boolean isValid = service.validateCredentialsFromRequest(request);
            
            return ResponseEntity.ok(BaseControllerUtil.buildValidationResponse(
                isValid,
                "Credentials validated successfully for " + request.getProvider(),
                "Credential validation failed for " + request.getProvider()));
        }, BaseControllerUtil.VALIDATION_EXCEPTION_HANDLER);
    }
    
    /**
     * Send test notification
     * POST /api/channel-integration/send-test
     */
    @PostMapping("/send-test")
    @Operation(summary = "Send Test Notification",
            description = "Sends a test notification to verify the integration is working")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Test notification sent"),
            @ApiResponse(responseCode = "400", description = "Failed to send test notification"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Map<String, Object>> sendTestNotification(@Valid @RequestBody TestNotificationRequest request) {
        return BaseControllerUtil.executeWithCustomErrorHandling(() -> {
            log.info("Sending test notification. Provider: {}", request.getProvider());
            
            boolean sent = service.sendTestNotification(request);
            
            return ResponseEntity.ok(BaseControllerUtil.buildBooleanResponse(
                sent,
                "Test notification sent successfully",
                "Failed to send test notification"));
        }, BaseControllerUtil.SEND_OPERATION_EXCEPTION_HANDLER);
    }
    
    /**
     * Send notification to channel
     * POST /api/channel-integration/send-notification
     */
    @PostMapping("/send-notification")
    @Operation(summary = "Send Notification to Channel",
            description = "Sends a notification to the configured channel (for future use)")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "200", description = "Notification sent"),
            @ApiResponse(responseCode = "400", description = "Failed to send notification"),
            @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Map<String, Object>> sendNotification(@Valid @RequestBody SendNotificationRequest request) {
        return BaseControllerUtil.executeWithCustomErrorHandling(() -> {
            log.info("Sending notification. Provider: {}", request.getProvider());
            
            boolean sent = service.sendNotification(request);
            
            return ResponseEntity.ok(BaseControllerUtil.buildBooleanResponse(
                sent,
                "Notification sent successfully",
                "Failed to send notification"));
        }, BaseControllerUtil.SEND_OPERATION_EXCEPTION_HANDLER);
    }
    
    /**
     * Delete configuration
     * DELETE /api/channel-integration/config/{id}
     */
    @DeleteMapping("/config/{id}")
    @Operation(summary = "Delete Configuration",
            description = "Deletes a channel integration configuration")
    public ResponseEntity<Map<String, Object>> deleteConfig(@PathVariable Long id) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            service.delete(id);
            
            log.info("Channel integration configuration deleted successfully. ID: {}", id);
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "Configuration deleted successfully"));
        }, "deleting configuration");
    }
    
    /**
     * Deactivate configuration
     * PUT /api/channel-integration/config/{id}/deactivate
     */
    @PutMapping("/config/{id}/deactivate")
    @Operation(summary = "Deactivate Configuration",
            description = "Deactivates a channel integration configuration without deleting it")
    public ResponseEntity<Map<String, Object>> deactivateConfig(@PathVariable Long id) {
        return BaseControllerUtil.executeWithErrorHandling(() -> {
            service.deactivate(id);
            
            log.info("Channel integration configuration deactivated successfully. ID: {}", id);
            return ResponseEntity.ok(BaseControllerUtil.buildSuccessResponse(
                "Configuration deactivated successfully"));
        }, "deactivating configuration");
    }
}

