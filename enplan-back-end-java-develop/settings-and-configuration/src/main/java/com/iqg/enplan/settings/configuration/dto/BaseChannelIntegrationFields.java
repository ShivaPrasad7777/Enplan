package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.Data;

/**
 * Base class for common channel integration fields.
 * Reduces code duplication between ChannelIntegrationConfigDto and ValidateCredentialsRequest.
 * Child classes can add additional validation annotations as needed.
 */
@Data
public abstract class BaseChannelIntegrationFields {
    
    @Pattern(regexp = "^(SLACK|TEAMS)$", message = "Provider must be either 'SLACK' or 'TEAMS'")
    protected String provider;
    
    // Common fields
    @Size(max = 1000, message = "Webhook URL must not exceed 1000 characters")
    protected String webhookUrl;
    
    // Microsoft Teams specific fields
    @Size(max = 500, message = "Tenant ID must not exceed 500 characters")
    protected String tenantId;
    
    @Size(max = 500, message = "Client ID must not exceed 500 characters")
    protected String clientId;
    
    @Size(max = 1000, message = "Client Secret must not exceed 1000 characters")
    protected String clientSecret;
    
    @Size(max = 255, message = "Channel name must not exceed 255 characters")
    protected String channelName;
    
    // Slack specific fields
    @Size(max = 255, message = "Channel ID must not exceed 255 characters")
    protected String channelId;
    
    @Size(max = 255, message = "Workspace name must not exceed 255 characters")
    protected String workspaceName;
    
    @Size(max = 1000, message = "OAuth token must not exceed 1000 characters")
    protected String oauthToken;
}

