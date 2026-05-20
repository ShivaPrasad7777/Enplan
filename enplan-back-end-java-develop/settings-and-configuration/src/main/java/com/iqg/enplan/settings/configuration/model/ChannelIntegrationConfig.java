package com.iqg.enplan.settings.configuration.model;

import jakarta.persistence.*;
import lombok.*;
import java.util.Objects;

/**
 * Channel Integration Configuration Entity
 * Supports Slack and Microsoft Teams integrations
 */
@Data
@NoArgsConstructor
@AllArgsConstructor
@ToString(callSuper = true)
@Entity
@Table(name = "channel_integration_config")
public class ChannelIntegrationConfig extends BaseActiveEntityWithId {
    
    @Column(nullable = false, length = 50)
    private String provider; // SLACK or TEAMS
    
    // Common fields for both providers
    @Column(name = "webhook_url", length = 1000)
    private String webhookUrl; // Used by both Slack and Teams
    
    // Microsoft Teams specific fields
    @Column(name = "tenant_id", length = 500)
    private String tenantId; // MS Teams only
    
    @Column(name = "client_id", length = 500)
    private String clientId; // MS Teams only
    
    @Column(name = "client_secret", length = 1000)
    private String clientSecret; // MS Teams only (should be encrypted in production)
    
    @Column(name = "channel_name", length = 255)
    private String channelName; // Teams channel name
    
    // Slack specific fields
    @Column(name = "channel_id", length = 255)
    private String channelId; // Slack channel ID
    
    @Column(name = "workspace_name", length = 255)
    private String workspaceName; // Slack workspace name
    
    @Column(name = "oauth_token", length = 1000)
    private String oauthToken; // Slack OAuth token (should be encrypted in production)

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (o == null || getClass() != o.getClass()) return false;
        ChannelIntegrationConfig that = (ChannelIntegrationConfig) o;
        return Objects.equals(getId(), that.getId());
    }

    @Override
    public int hashCode() {
        return Objects.hash(getId());
    }
}

