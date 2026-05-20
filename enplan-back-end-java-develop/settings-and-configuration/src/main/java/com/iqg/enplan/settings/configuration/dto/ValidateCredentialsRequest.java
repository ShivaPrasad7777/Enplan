package com.iqg.enplan.settings.configuration.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import lombok.EqualsAndHashCode;
import lombok.NoArgsConstructor;
import lombok.ToString;

/**
 * DTO for validating channel integration credentials
 * Supports both Slack and Microsoft Teams
 */
@Data
@NoArgsConstructor
@EqualsAndHashCode(callSuper = true)
@ToString(callSuper = true)
public class ValidateCredentialsRequest extends BaseChannelIntegrationFields {
    
    @NotBlank(message = "Provider is required")
    @Override
    public String getProvider() {
        return provider;
    }
}

