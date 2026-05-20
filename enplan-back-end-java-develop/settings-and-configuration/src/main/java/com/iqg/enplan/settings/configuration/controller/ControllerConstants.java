package com.iqg.enplan.settings.configuration.controller;

/**
 * Constants used across controllers to avoid string literal duplication.
 */
public final class ControllerConstants {
    
    private ControllerConstants() {
        // Utility class - prevent instantiation
    }
    
    // Response keys
    public static final String KEY_SUCCESS = "success";
    public static final String KEY_MESSAGE = "message";
    public static final String KEY_ERROR = "error";
    public static final String KEY_DATA = "data";
    public static final String KEY_VERIFIED = "verified";
    public static final String KEY_GATEWAY = "gateway";
    public static final String KEY_OTP_CODE = "otpCode";
    public static final String KEY_RETRIES_REMAINING = "retriesRemaining";
    public static final String KEY_COUNT = "count";
    
    // Gateway names
    public static final String GATEWAY_TWILIO = "Twilio";
    public static final String GATEWAY_NEXMO = "Nexmo";
    public static final String GATEWAY_MOJO_AUTH = "MojoAuth";
    public static final String GATEWAY_MAILERSEND = "Mailersend";
    
    // Field names
    public static final String FIELD_GATEWAY_NAME = "gatewayName";
    public static final String FIELD_PHONE_NUMBER = "phoneNumber";
    public static final String FIELD_IS_ACTIVE = "isActive";
    public static final String FIELD_CREATED_AT = "createdAt";
    public static final String FIELD_UPDATED_AT = "updatedAt";
    public static final String FIELD_CONFIG_ID = "configId";
    public static final String FIELD_PROVIDER_ID = "providerId";
    public static final String FIELD_AUTH_PROTOCOL = "authProtocol";
    public static final String FIELD_IDP_URL = "idpUrl";
    public static final String FIELD_TENANT_ID = "tenantId";
    
    // Error types
    public static final String ERROR_VALIDATION = "VALIDATION_ERROR";
    public static final String ERROR_INTERNAL = "INTERNAL_ERROR";
    public static final String ERROR_CONFIG = "CONFIG_ERROR";
    public static final String ERROR_AUTH_FAILED = "AUTH_FAILED";
    
    // Common messages
    public static final String MSG_ERROR_VALIDATING_OTP = "Error validating OTP: ";
    public static final String MSG_UNEXPECTED_ERROR_PREFIX = "Unexpected error: ";
    
    // HTTP Headers
    public static final String HEADER_USER_AGENT = "User-Agent";
    public static final String HEADER_X_FORWARDED_FOR = "X-Forwarded-For";
    public static final String HEADER_X_REAL_IP = "X-Real-IP";
    
    // Request parameters
    public static final String PARAM_PROVIDER = "provider";
    public static final String PARAM_SAML_RESPONSE = "SAMLResponse";
    
    // Messages
    public static final String MSG_VALIDATION_ERROR = "Validation error: {}";
    public static final String MSG_UNEXPECTED_ERROR = "Unexpected error: ";
    public static final String MSG_INTERNAL_SERVER_ERROR = "Internal server error";
    
    // Other constants
    public static final String SOURCE_AUTHENTICATOR_APP_CONFIG = "authenticator_app_config";
    public static final String PROVIDER_MICROSOFT = "microsoft";
    public static final Long PROVIDER_ID_MICROSOFT = 1L;
    public static final String SUFFIX_NOT_TWILIO_CREDENTIAL = " is not a Twilio credential";
    public static final String DEFAULT_MAILERSEND_EMAIL = "noreply@trial.mailersend.net";
    public static final String MSG_MOJO_AUTH_NOT_FOUND = "MojoAuth credentials not found";
    
    // HTML constants
    public static final String HTML_CLOSE_DIV = "</div>";
    public static final String HTML_DESCRIPTION_P = "<p class='description'>";
    
    // TwoFactorAuth constants
    public static final String MSG_OTP_SENT_SUCCESS = "OTP sent successfully to ";
    public static final String MSG_CHECK_LOGS = ". Check application logs for details.";
    public static final String MSG_CREDENTIAL_WITH_ID = "Credential with ID ";
    public static final String MSG_TWILIO_CREDENTIALS_NOT_FOUND = "Twilio credentials not found with ID: ";
    public static final String MSG_WHATSAPP_CREDENTIALS_NOT_FOUND = "WhatsApp credentials not found with ID: ";
    public static final String KEY_MESSAGE_SID = "messageSid";
}

