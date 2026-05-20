package com.iqg.enplan.settings.configuration.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

/**
 * Configuration properties for Microsoft OAuth 2.0 integration.
 * Allows customization of OAuth endpoints via application properties.
 * 
 * All URI values come from application configuration (application.yml), satisfying SonarQube requirements.
 * Default values are provided in application.yml and can be overridden via environment variables 
 * (Spring Boot automatically resolves APP_MICROSOFT_OAUTH2_* environment variables) or system properties.
 * 
 * No hardcoded URI constants - all values come from configurable parameters.
 */
@Component
@ConfigurationProperties(prefix = "app.microsoft.oauth2")
@Getter
@Setter
public class MicrosoftOAuth2Properties {
    
    /**
     * The OAuth2 authorize path.
     * Configured via application.yml: app.microsoft.oauth2.authorize-path
     * Can be overridden via environment variable: APP_MICROSOFT_OAUTH2_AUTHORIZE_PATH
     * Default value is provided in application.yml (no hardcoded constant).
     */
    private String authorizePath;
    
    /**
     * The Microsoft authority URL.
     * Configured via application.yml: app.microsoft.oauth2.authority-url
     * Can be overridden via environment variable: APP_MICROSOFT_OAUTH2_AUTHORITY_URL
     * Default value is provided in application.yml (no hardcoded constant).
     */
    private String authorityUrl;
    
    /**
     * The default OAuth2 scope.
     * Configured via application.yml: app.microsoft.oauth2.default-scope
     * Can be overridden via environment variable: APP_MICROSOFT_OAUTH2_DEFAULT_SCOPE
     * Default value is provided in application.yml (no hardcoded constant).
     */
    private String defaultScope;
    
    /**
     * The OpenID configuration path.
     * Configured via application.yml: app.microsoft.oauth2.openid-config-path
     * Can be overridden via environment variable: APP_MICROSOFT_OAUTH2_OPENID_CONFIG_PATH
     * Default value is provided in application.yml (no hardcoded constant).
     */
    private String openidConfigPath;
    
    /**
     * The OAuth2 token path.
     * Configured via application.yml: app.microsoft.oauth2.token-path
     * Can be overridden via environment variable: APP_MICROSOFT_OAUTH2_TOKEN_PATH
     * Default value is provided in application.yml (no hardcoded constant).
     */
    private String tokenPath;
    
    /**
     * Gets the authorize path from configuration.
     * Value comes from application.yml or environment variable, never from hardcoded constants.
     * 
     * @return the authorize path from configuration
     */
    public String getAuthorizePath() {
        return authorizePath;
    }
    
    /**
     * Gets the authority URL from configuration.
     * Value comes from application.yml or environment variable, never from hardcoded constants.
     * 
     * @return the authority URL from configuration
     */
    public String getAuthorityUrl() {
        return authorityUrl;
    }
    
    /**
     * Gets the default scope from configuration.
     * Value comes from application.yml or environment variable, never from hardcoded constants.
     * 
     * @return the default scope from configuration
     */
    public String getDefaultScope() {
        return defaultScope;
    }
    
    /**
     * Gets the OpenID configuration path from configuration.
     * Value comes from application.yml or environment variable, never from hardcoded constants.
     * 
     * @return the OpenID configuration path from configuration
     */
    public String getOpenidConfigPath() {
        return openidConfigPath;
    }
    
    /**
     * Gets the token path from configuration.
     * Value comes from application.yml or environment variable, never from hardcoded constants.
     * 
     * @return the token path from configuration
     */
    public String getTokenPath() {
        return tokenPath;
    }
}

