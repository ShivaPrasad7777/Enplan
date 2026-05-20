package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

/**
 * DTO for Channel Integration Configuration
 * Supports both Slack and Microsoft Teams
 */
@Data
@NoArgsConstructor
@EqualsAndHashCode(callSuper = true)
@ToString(callSuper = true)
public class ChannelIntegrationConfigDto extends BaseChannelIntegrationFields {
    
    // Validation annotations on getters (Bean Validation supports this)
    @NotBlank(message = "Provider is required")
    @Override
    public String getProvider() {
        return provider;
    }
    
    @NotBlank(message = "Webhook URL is required")
    @Override
    public String getWebhookUrl() {
        return webhookUrl;
    }
}

