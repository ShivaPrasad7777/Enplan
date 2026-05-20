package com.iqg.enplan.settings.configuration.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Supplier;

/**
 * Utility class for common controller operations to reduce code duplication.
 * Provides methods for building responses, handling errors, and mapping entities.
 */
public final class BaseControllerUtil {
    
    private BaseControllerUtil() {
        // Utility class - prevent instantiation
    }
    
    /**
     * Builds a success response with optional data.
     */
    public static Map<String, Object> buildSuccessResponse(String message) {
        Map<String, Object> response = new HashMap<>();
        response.put(ControllerConstants.KEY_SUCCESS, true);
        response.put(ControllerConstants.KEY_MESSAGE, message);
        return response;
    }
    
    /**
     * Builds a success response with data.
     */
    public static Map<String, Object> buildSuccessResponse(String message, Object data) {
        Map<String, Object> response = buildSuccessResponse(message);
        response.put(ControllerConstants.KEY_DATA, data);
        return response;
    }
    
    /**
     * Builds an error response.
     */
    public static Map<String, Object> buildErrorResponse(String message) {
        Map<String, Object> response = new HashMap<>();
        response.put(ControllerConstants.KEY_SUCCESS, false);
        response.put(ControllerConstants.KEY_MESSAGE, message);
        return response;
    }
    
    /**
     * Builds an error response with error type.
     */
    public static Map<String, Object> buildErrorResponse(String errorType, String message) {
        Map<String, Object> response = buildErrorResponse(message);
        response.put(ControllerConstants.KEY_ERROR, errorType);
        return response;
    }
    
    /**
     * Builds a not found response.
     */
    public static Map<String, Object> buildNotFoundResponse(String message) {
        return buildErrorResponse(ControllerConstants.ERROR_CONFIG, message);
    }
    
    /**
     * Executes an operation and handles exceptions with standard error responses.
     */
    public static ResponseEntity<Map<String, Object>> executeWithErrorHandling(
            Supplier<ResponseEntity<Map<String, Object>>> operation,
            String operationName) {
        try {
            return operation.get();
        } catch (IllegalArgumentException e) {
            Map<String, Object> error = buildErrorResponse(ControllerConstants.ERROR_VALIDATION, e.getMessage());
            return ResponseEntity.badRequest().body(error);
        } catch (Exception e) {
            Map<String, Object> error = buildErrorResponse(
                ControllerConstants.ERROR_INTERNAL,
                "Error " + operationName + ": " + e.getMessage()
            );
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    /**
     * Executes an operation with custom exception handling.
     */
    public static ResponseEntity<Map<String, Object>> executeWithCustomErrorHandling(
            Supplier<ResponseEntity<Map<String, Object>>> operation,
            ExceptionHandler exceptionHandler) {
        try {
            return operation.get();
        } catch (IllegalArgumentException e) {
            return exceptionHandler.handleValidationError(e);
        } catch (RuntimeException e) {
            return exceptionHandler.handleRuntimeException(e);
        } catch (Exception e) {
            return exceptionHandler.handleException(e);
        }
    }
    
    /**
     * Maps SMS gateway credentials to response map (without sensitive data).
     */
    public static Map<String, Object> mapSmsCredentialsToResponse(
            com.iqg.enplan.settings.configuration.model.SmsGatewayCredentials credentials) {
        Map<String, Object> data = new HashMap<>();
        data.put("id", credentials.getId());
        data.put(ControllerConstants.FIELD_GATEWAY_NAME, credentials.getGatewayName());
        data.put(ControllerConstants.FIELD_PHONE_NUMBER, credentials.getPhoneNumber());
        data.put(ControllerConstants.FIELD_IS_ACTIVE, credentials.getIsActive());
        data.put(ControllerConstants.FIELD_CREATED_AT, credentials.getCreatedAt());
        data.put(ControllerConstants.FIELD_UPDATED_AT, credentials.getUpdatedAt());
        return data;
    }
    
    /**
     * Maps WhatsApp gateway credentials to response map (without sensitive data).
     */
    public static Map<String, Object> mapWhatsAppCredentialsToResponse(
            com.iqg.enplan.settings.configuration.model.WhatsAppGatewayCredentials credentials) {
        Map<String, Object> data = new HashMap<>();
        data.put("id", credentials.getId());
        data.put(ControllerConstants.FIELD_GATEWAY_NAME, credentials.getGatewayName());
        data.put(ControllerConstants.FIELD_PHONE_NUMBER, credentials.getPhoneNumber());
        data.put(ControllerConstants.FIELD_IS_ACTIVE, credentials.getIsActive());
        data.put(ControllerConstants.FIELD_CREATED_AT, credentials.getCreatedAt());
        data.put(ControllerConstants.FIELD_UPDATED_AT, credentials.getUpdatedAt());
        return data;
    }
    
    /**
     * Maps SSO config to response map.
     */
    public static Map<String, Object> mapSsoConfigToResponse(
            com.iqg.enplan.settings.configuration.model.SsoConfig config) {
        Map<String, Object> response = buildSuccessResponse("SSO configuration retrieved successfully");
        response.put(ControllerConstants.FIELD_CONFIG_ID, config.getConfigId());
        response.put(ControllerConstants.FIELD_AUTH_PROTOCOL, config.getAuthProtocol());
        response.put(ControllerConstants.FIELD_PROVIDER_ID, config.getProviderId());
        response.put(ControllerConstants.FIELD_IDP_URL, config.getIdpUrl());
        response.put(ControllerConstants.FIELD_TENANT_ID, config.getTenantId());
        return response;
    }
    
    /**
     * Trims a string if not null.
     */
    public static String trimIfNotNull(String value) {
        return value != null ? value.trim() : null;
    }
    
    /**
     * Masks sensitive account SID for logging.
     */
    public static String maskAccountSid(String accountSid) {
        if (accountSid == null || accountSid.length() <= 8) {
            return accountSid != null ? accountSid + "..." : "null";
        }
        return accountSid.substring(0, 8) + "...";
    }
    
    /**
     * Masks sensitive API key for logging.
     */
    public static String maskApiKey(String apiKey) {
        if (apiKey == null || apiKey.length() <= 8) {
            return apiKey != null ? apiKey + "..." : "null";
        }
        return apiKey.substring(0, Math.min(8, apiKey.length())) + "...";
    }
    
    /**
     * Builds a validation response based on boolean result.
     */
    public static Map<String, Object> buildValidationResponse(boolean isValid, String successMessage, String failureMessage) {
        Map<String, Object> response = new HashMap<>();
        response.put(ControllerConstants.KEY_SUCCESS, isValid);
        response.put(ControllerConstants.KEY_MESSAGE, isValid ? successMessage : failureMessage);
        return response;
    }
    
    /**
     * Builds a boolean operation response (e.g., for send operations).
     */
    public static Map<String, Object> buildBooleanResponse(boolean success, String successMessage, String failureMessage) {
        Map<String, Object> response = new HashMap<>();
        response.put(ControllerConstants.KEY_SUCCESS, success);
        response.put(ControllerConstants.KEY_MESSAGE, success ? successMessage : failureMessage);
        return response;
    }
    
    /**
     * Standard exception handler for validation operations.
     */
    public static final ExceptionHandler VALIDATION_EXCEPTION_HANDLER = new ExceptionHandler() {
        @Override
        public ResponseEntity<Map<String, Object>> handleValidationError(IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                .body(buildErrorResponse(ControllerConstants.ERROR_VALIDATION, e.getMessage()));
        }
        
        @Override
        public ResponseEntity<Map<String, Object>> handleRuntimeException(RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(buildErrorResponse("VALIDATION_FAILED", e.getMessage()));
        }
    };
    
    /**
     * Standard exception handler for send/notification operations.
     */
    public static final ExceptionHandler SEND_OPERATION_EXCEPTION_HANDLER = new ExceptionHandler() {
        @Override
        public ResponseEntity<Map<String, Object>> handleValidationError(IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                .body(buildErrorResponse(ControllerConstants.ERROR_VALIDATION, e.getMessage()));
        }
        
        @Override
        public ResponseEntity<Map<String, Object>> handleRuntimeException(RuntimeException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(buildErrorResponse("SEND_FAILED", e.getMessage()));
        }
    };
    
    /**
     * Functional interface for custom exception handling.
     */
    @FunctionalInterface
    public interface ExceptionHandler {
        ResponseEntity<Map<String, Object>> handleValidationError(IllegalArgumentException e);
        default ResponseEntity<Map<String, Object>> handleRuntimeException(RuntimeException e) {
            Map<String, Object> error = buildErrorResponse(e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
        default ResponseEntity<Map<String, Object>> handleException(Exception e) {
            Map<String, Object> error = buildErrorResponse(
                ControllerConstants.ERROR_INTERNAL,
                ControllerConstants.MSG_UNEXPECTED_ERROR_PREFIX + e.getMessage() + ControllerConstants.MSG_CHECK_LOGS
            );
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(error);
        }
    }
    
    /**
     * Result class for brand name validation.
     */
    public static class BrandNameValidationResult {
        private final boolean valid;
        private final String normalizedBrandName;
        private final String errorMessage;
        
        private BrandNameValidationResult(boolean valid, String normalizedBrandName, String errorMessage) {
            this.valid = valid;
            this.normalizedBrandName = normalizedBrandName;
            this.errorMessage = errorMessage;
        }
        
        public static BrandNameValidationResult valid(String normalizedBrandName) {
            return new BrandNameValidationResult(true, normalizedBrandName, null);
        }
        
        public static BrandNameValidationResult invalid(String errorMessage) {
            return new BrandNameValidationResult(false, null, errorMessage);
        }
        
        public boolean isValid() {
            return valid;
        }
        
        public String getNormalizedBrandName() {
            return normalizedBrandName;
        }
        
        public String getErrorMessage() {
            return errorMessage;
        }
    }
    
    /**
     * Validates and normalizes Nexmo brand name.
     * Converts to uppercase and validates format (1-11 alphanumeric characters).
     * 
     * @param brandName The brand name to validate
     * @return ValidationResult with normalized brand name if valid, or error message if invalid
     */
    public static BrandNameValidationResult validateAndNormalizeNexmoBrandName(String brandName) {
        String normalized = brandName != null ? brandName.toUpperCase() : null;
        if (normalized == null || !normalized.matches("^[A-Z0-9]{1,11}$")) {
            return BrandNameValidationResult.invalid(
                "Brand Name must be 1-11 alphanumeric characters (uppercase only). Provided: " + brandName);
        }
        return BrandNameValidationResult.valid(normalized);
    }

    /**
     * Key used in helper maps to indicate an error ResponseEntity.
     */
    public static final String HELPER_ERROR_RESPONSE_KEY = "errorResponse";

    /**
     * Create or update SmsGatewayCredentials for Nexmo using provided dto and optional existing entity.
     * Handles brand name validation, trimming, and clearing Twilio-specific fields.
     * Returns a map with keys: "errorResponse" -> ResponseEntity (if validation failed), or
     * "credentials" -> SmsGatewayCredentials to be saved.
     */
    public static java.util.Map<String, Object> buildOrUpdateNexmoCredentials(
            com.iqg.enplan.settings.configuration.dto.NexmoCredentialsDto dto,
            java.util.Optional<com.iqg.enplan.settings.configuration.model.SmsGatewayCredentials> existingOpt) {
        java.util.Map<String, Object> result = new java.util.HashMap<>();

        BrandNameValidationResult brandNameResult = validateAndNormalizeNexmoBrandName(dto.getBrandName());
        if (!brandNameResult.isValid()) {
            result.put(HELPER_ERROR_RESPONSE_KEY, ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(buildErrorResponse(ControllerConstants.ERROR_VALIDATION, brandNameResult.getErrorMessage())));
            return result;
        }

        String brandName = brandNameResult.getNormalizedBrandName();

        com.iqg.enplan.settings.configuration.model.SmsGatewayCredentials credentials;
        if (existingOpt.isPresent()) {
            credentials = existingOpt.get();
            credentials.setApiKey(trimIfNotNull(dto.getApiKey()));
            credentials.setApiSecret(trimIfNotNull(dto.getApiSecret()));
            credentials.setBrandName(brandName);
            credentials.setUpdatedAt(LocalDateTime.now());
            credentials.setIsActive(true);
            // Ensure Twilio fields are not mixed in
            credentials.setPhoneNumber(null);
            credentials.setAccountSid(null);
            credentials.setAuthToken(null);
        } else {
            credentials = new com.iqg.enplan.settings.configuration.model.SmsGatewayCredentials();
            credentials.setGatewayName(ControllerConstants.GATEWAY_NEXMO);
            credentials.setApiKey(trimIfNotNull(dto.getApiKey()));
            credentials.setApiSecret(trimIfNotNull(dto.getApiSecret()));
            credentials.setBrandName(brandName);
            credentials.setIsActive(true);
            // Ensure Twilio fields are not mixed in
            credentials.setPhoneNumber(null);
            credentials.setAccountSid(null);
            credentials.setAuthToken(null);
        }

        result.put("credentials", credentials);
        return result;
    }
}

