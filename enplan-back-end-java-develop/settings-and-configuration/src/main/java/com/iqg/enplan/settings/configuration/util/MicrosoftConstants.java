package com.iqg.enplan.settings.configuration.util;

/**
 * Shared constants for Microsoft authentication and Graph API integration.
 * This class centralizes common constants to reduce duplication across services.
 */
public final class MicrosoftConstants {
    
    private MicrosoftConstants() {
        // Utility class - prevent instantiation
    }
    
    // HTTP headers
    public static final String HEADER_AUTHORIZATION = "Authorization";
    public static final String HEADER_BEARER_PREFIX = "Bearer ";
    public static final String HEADER_ACCEPT = "Accept";
    public static final String HEADER_CONTENT_TYPE = "Content-Type";
    public static final String CONTENT_TYPE_JSON = "application/json";
    public static final String CONTENT_TYPE_FORM_URLENCODED = "application/x-www-form-urlencoded";
    
    // Response keys
    public static final String RESPONSE_KEY_ACCESS_TOKEN = "access_token";
    
    // Provider IDs
    public static final Long MICROSOFT_PROVIDER_ID = 1L;
    
    // Default values
    public static final String DEFAULT_AUTH_PROTOCOL = "oauth2";
    
    // Field names
    public static final String FIELD_IDP_URL = "idpUrl";
    public static final String FIELD_CONNECTION = "connection";
    public static final String FIELD_USER_EMAIL = "userEmail";
    public static final String FIELD_TENANT_ID = "tenantId";
    
    // Error codes
    public static final String ERROR_INVALID_TENANT_ID = "INVALID_TENANT_ID";
    public static final String ERROR_TENANT_VALIDATION_ERROR = "TENANT_VALIDATION_ERROR";
    public static final String ERROR_TENANT_NOT_FOUND = "TENANT_NOT_FOUND";
    public static final String ERROR_INVALID_EMAIL_FORMAT = "INVALID_EMAIL_FORMAT";
    public static final String ERROR_TENANT_ID_REQUIRED = "TENANT_ID_REQUIRED";
    public static final String ERROR_ACCESS_TOKEN_ERROR = "ACCESS_TOKEN_ERROR";
    public static final String ERROR_USER_NOT_FOUND = "USER_NOT_FOUND";
    public static final String ERROR_AUTHENTICATOR_NOT_REGISTERED = "AUTHENTICATOR_NOT_REGISTERED";
    public static final String ERROR_USER_EMAIL_VALIDATION_ERROR = "USER_EMAIL_VALIDATION_ERROR";
    
    // Message prefixes
    public static final String MSG_PREFIX_USER_EMAIL = "User email '";
    public static final String MSG_PREFIX_TENANT_ID = "Tenant ID '";
}

